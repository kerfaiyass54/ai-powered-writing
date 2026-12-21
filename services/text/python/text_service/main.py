import os
from contextlib import asynccontextmanager

from aiokafka import AIOKafkaProducer
from elasticsearch import AsyncElasticsearch
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pymongo import AsyncMongoClient
from redis.asyncio import Redis

from text_service.api.v1.router import api_router
from text_service.core.config import get_settings
from text_service.infrastructure.cache.redis_response_cache import RedisResponseCacheMiddleware
from text_service.infrastructure.messaging.kafka_correction_publisher import KafkaCorrectionPublisher
from text_service.infrastructure.persistence.mongo_text_repository import MongoTextRepository
from text_service.infrastructure.search.elasticsearch_conversation_repository import ElasticsearchConversationRepository


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    mongo = AsyncMongoClient(settings.mongodb_url)
    elasticsearch = AsyncElasticsearch(settings.elasticsearch_url)
    producer = AIOKafkaProducer(bootstrap_servers=settings.kafka_bootstrap_servers)
    redis = Redis(host=os.getenv("REDIS_HOST", "localhost"), port=int(os.getenv("REDIS_PORT", "6379")), password=os.getenv("REDIS_PASSWORD") or None, decode_responses=True)
    try:
        await mongo.admin.command("ping")
        if not await elasticsearch.ping():
            raise RuntimeError("Elasticsearch health check failed")
        await producer.start()
        # Redis is an optimization: the service remains available if the cache is down.
        try:
            await redis.ping()
            app.state.redis_client = redis
        except Exception:
            app.state.redis_client = None

        database = mongo[settings.mongodb_database]
        text_repository = MongoTextRepository(database[settings.mongodb_text_collection])
        await text_repository.ensure_indexes()
        sentiment_collection = database["sentiments"]
        await sentiment_collection.create_index("name_key", unique=True, sparse=True, name="sentiment_name_unique_idx")
        prediction_collection = database["predictions"]
        await prediction_collection.create_index("textId", name="prediction_text_idx")
        await prediction_collection.create_index("sentimentIds", name="prediction_sentiments_idx")
        emotion_analysis_collection = database["emotion_analyses"]
        await emotion_analysis_collection.create_index("textId", name="emotion_analysis_text_idx")
        await emotion_analysis_collection.create_index([("textId", 1), ("date", -1)], name="emotion_analysis_history_idx")
        app.state.sentiment_collection = sentiment_collection
        app.state.prediction_collection = prediction_collection
        app.state.emotion_analysis_collection = emotion_analysis_collection
        app.state.draft_collection = database["drafts"]
        app.state.mistake_collection = database["mistakes"]
        conversation_repository = ElasticsearchConversationRepository(
            elasticsearch, settings.elasticsearch_conversations_index
        )
        await conversation_repository.ensure_index()

        app.state.text_repository = text_repository
        app.state.conversation_repository = conversation_repository
        app.state.correction_publisher = KafkaCorrectionPublisher(
            producer, settings.kafka_correction_request_topic
        )
        app.state.mongo_client = mongo
        app.state.elasticsearch_client = elasticsearch
        yield
    finally:
        await producer.stop()
        await elasticsearch.close()
        await mongo.close()
        await redis.aclose()


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(
        title="AI Writing · Text Service",
        description="Text, sentiment, draft, prediction and correction APIs with MongoDB persistence and Elasticsearch conversation search.",
        version="1.2.0", lifespan=lifespan,
    )
    application.add_middleware(RedisResponseCacheMiddleware, ttl_seconds=30)
    allowed_origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]
    application.add_middleware(
        CORSMiddleware, allow_origins=allowed_origins, allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "Accept"],
    )
    application.include_router(api_router, prefix=settings.api_v1_prefix)

    @application.get("/health/live", tags=["health"])
    async def liveness() -> dict[str, str]:
        return {"status": "alive", "service": settings.service_name}

    @application.get("/health/ready", tags=["health"], response_model=None)
    async def readiness() -> JSONResponse | dict[str, str]:
        try:
            mongo_ok = await application.state.mongo_client.admin.command("ping")
            elasticsearch_ok = await application.state.elasticsearch_client.ping()
            if mongo_ok.get("ok") != 1 or not elasticsearch_ok:
                raise RuntimeError("A required dependency is unavailable")
        except Exception:
            return JSONResponse(status_code=503, content={"status": "not_ready", "service": settings.service_name})
        return {"status": "ready", "service": settings.service_name}

    return application


app = create_app()
