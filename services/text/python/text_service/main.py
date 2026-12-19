from contextlib import asynccontextmanager

from elasticsearch import AsyncElasticsearch
from fastapi import FastAPI
from pymongo import AsyncMongoClient

from text_service.api.v1.router import api_router
from text_service.core.config import get_settings
from text_service.infrastructure.persistence.mongo_text_repository import MongoTextRepository
from text_service.infrastructure.search.elasticsearch_conversation_repository import ElasticsearchConversationRepository


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    mongo = AsyncMongoClient(settings.mongodb_url)
    elasticsearch = AsyncElasticsearch(settings.elasticsearch_url)
    try:
        await mongo.admin.command("ping")
        if not await elasticsearch.ping():
            raise RuntimeError("Elasticsearch health check failed")

        database = mongo[settings.mongodb_database]
        text_repository = MongoTextRepository(database[settings.mongodb_text_collection])
        await text_repository.ensure_indexes()
        conversation_repository = ElasticsearchConversationRepository(
            elasticsearch, settings.elasticsearch_conversations_index
        )
        await conversation_repository.ensure_index()

        app.state.text_repository = text_repository
        app.state.conversation_repository = conversation_repository
        yield
    finally:
        await elasticsearch.close()
        await mongo.close()


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(
        title="AI Writing · Text Service",
        description="Text lifecycle API with MongoDB persistence and Elasticsearch conversation search.",
        version="1.0.0",
        lifespan=lifespan,
    )
    application.include_router(api_router, prefix=settings.api_v1_prefix)

    @application.get("/health/live", tags=["health"])
    async def liveness() -> dict[str, str]:
        return {"status": "alive", "service": settings.service_name}

    @application.get("/health/ready", tags=["health"])
    async def readiness() -> dict[str, str]:
        return {"status": "ready", "service": settings.service_name}

    return application


app = create_app()
