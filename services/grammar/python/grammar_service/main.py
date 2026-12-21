import asyncio
import os
from contextlib import asynccontextmanager

from elasticsearch import AsyncElasticsearch
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import AsyncMongoClient
from redis.asyncio import Redis

from grammar_service.api.v1.endpoints.grammar_rules import router
from grammar_service.api.v1.endpoints.rag import router as rag_router
from grammar_service.api.v1.endpoints.corrections import router as corrections_router
from grammar_service.application.services.rag_job_service import RAGJobService
from grammar_service.corrections.consumer import consume_correction_requests
from grammar_service.infrastructure.cache.redis_response_cache import RedisResponseCacheMiddleware
from grammar_service.infrastructure.persistence.mongo_grammar_rule_repository import MongoGrammarRuleRepository

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
MONGODB_DATABASE = os.getenv("MONGODB_DATABASE", "ai_writing")
CORS_ORIGINS = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:4200").split(",") if origin.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
    client = AsyncMongoClient(MONGODB_URL)
    collection = client[MONGODB_DATABASE]["grammar_rules"]
    repository = MongoGrammarRuleRepository(collection)
    await repository.ensure_indexes()
    rag_jobs = RAGJobService(client[MONGODB_DATABASE]["grammar_rag_jobs"])
    await rag_jobs.ensure_indexes()

    redis = Redis(host=os.getenv("REDIS_HOST", "localhost"), port=int(os.getenv("REDIS_PORT", "6379")), password=os.getenv("REDIS_PASSWORD") or None, decode_responses=True)
    try:
        await redis.ping()
        app.state.redis_client = redis
    except Exception:
        app.state.redis_client = None

    corrections_es = AsyncElasticsearch(os.getenv("ELASTICSEARCH_URL", "http://localhost:9200"))
    await corrections_es.ping()
    app.state.corrections_es = corrections_es
    stop = asyncio.Event()
    consumer_task = asyncio.create_task(consume_correction_requests(stop))
    try:
        yield
    finally:
        stop.set()
        await consumer_task
        await corrections_es.close()
        await client.close()
        await redis.aclose()


app = FastAPI(title="Grammar Rules Service", version="1.1.0", lifespan=lifespan)
app.add_middleware(RedisResponseCacheMiddleware, ttl_seconds=30)
app.add_middleware(
    CORSMiddleware, allow_origins=CORS_ORIGINS, allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"], allow_headers=["*"],
)
app.include_router(router, prefix="/api/v1/grammar-rules", tags=["grammar-rules"])
app.include_router(rag_router, prefix="/api/v1/grammar-rag", tags=["grammar-rag"])
app.include_router(corrections_router, prefix="/api/v1/corrections", tags=["corrections"])


@app.get("/health")
async def health():
    return {"status": "ok"}
