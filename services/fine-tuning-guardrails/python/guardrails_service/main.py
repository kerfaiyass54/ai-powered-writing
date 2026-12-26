import asyncio
import json
from contextlib import asynccontextmanager

from aiokafka import AIOKafkaProducer
from fastapi import FastAPI
from pymongo import AsyncMongoClient

from .api import router
from .config import settings
from .kafka_worker import run_worker

@asynccontextmanager
async def lifespan(app: FastAPI):
    mongo = AsyncMongoClient(settings.mongodb_url)
    db = mongo[settings.mongodb_database]
    await db.guardrail_policies.create_index("category")
    await db.guardrail_events.create_index("request_id", unique=True)
    await db.guardrail_events.create_index("created_at", expireAfterSeconds=60 * 60 * 24 * 30)
    await db.guardrail_feedback.create_index("request_id", unique=True)

    producer = AIOKafkaProducer(
        bootstrap_servers=settings.kafka_bootstrap_servers,
        value_serializer=lambda value: json.dumps(value, default=str).encode(),
    )
    await producer.start()
    app.state.db = db
    app.state.kafka_producer = producer
    stop = asyncio.Event()
    worker = asyncio.create_task(run_worker(db, stop))
    try:
        yield
    finally:
        stop.set()
        await worker
        await producer.stop()
        await mongo.close()

app = FastAPI(title="Guardrails Service", version="1.0.0", lifespan=lifespan)
app.include_router(router, prefix="/api/v1/guardrails", tags=["guardrails"])
# The second prefix matches the gateway's /api/{service}/** proxy convention.
app.include_router(router, prefix="/api/guardrails", include_in_schema=False)

@app.get("/health")
async def health():
    return {"status": "ok"}
