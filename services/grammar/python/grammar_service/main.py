import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import AsyncMongoClient

from grammar_service.api.v1.endpoints.grammar_rules import router
from grammar_service.api.v1.endpoints.rag import router as rag_router
from grammar_service.application.services.rag_job_service import RAGJobService
from grammar_service.infrastructure.persistence.mongo_grammar_rule_repository import MongoGrammarRuleRepository

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
MONGODB_DATABASE = os.getenv("MONGODB_DATABASE", "ai_writing")
CORS_ORIGINS = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:4200").split(",") if origin.strip()]

client: AsyncMongoClient | None = None
repository: MongoGrammarRuleRepository
rag_jobs: RAGJobService


@asynccontextmanager
async def lifespan(app: FastAPI):
    global client, repository, rag_jobs
    client = AsyncMongoClient(MONGODB_URL)
    collection = client[MONGODB_DATABASE]["grammar_rules"]
    repository = MongoGrammarRuleRepository(collection)
    await repository.ensure_indexes()
    rag_jobs = RAGJobService(client[MONGODB_DATABASE]["grammar_rag_jobs"])
    await rag_jobs.ensure_indexes()
    yield
    await client.close()


app = FastAPI(title="Grammar Rules Service", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware, allow_origins=CORS_ORIGINS, allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"], allow_headers=["*"],
)
app.include_router(router, prefix="/api/v1/grammar-rules", tags=["grammar-rules"])
app.include_router(rag_router, prefix="/api/v1/grammar-rag", tags=["grammar-rag"])


@app.get("/health")
async def health():
    return {"status": "ok"}
