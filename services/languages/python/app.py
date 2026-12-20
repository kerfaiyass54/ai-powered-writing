import os
from datetime import datetime, timezone
from uuid import uuid4
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from elasticsearch import AsyncElasticsearch, NotFoundError

ES_URL = os.getenv("ELASTICSEARCH_URL", "http://localhost:9200")
INDEX = os.getenv("ELASTICSEARCH_INDEX", "language-texts")
client: AsyncElasticsearch | None = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global client
    client = AsyncElasticsearch(ES_URL)
    yield
    await client.close()

app = FastAPI(title="Language NLP helper", version="0.1.0", lifespan=lifespan)

class TextRequest(BaseModel):
    text: str = Field(min_length=1, max_length=10000)
    language: str = Field(min_length=2, max_length=12)

@app.get("/health")
async def health():
    return {"status": "ok", "elasticsearch": await client.ping()}

@app.post("/documents/{document_id}")
async def index_text(document_id: str, payload: TextRequest):
    await client.index(index=INDEX, id=document_id, document=payload.model_dump())
    return {"id": document_id, "indexed": True}

@app.get("/documents/{document_id}")
async def get_text(document_id: str):
    try:
        result = await client.get(index=INDEX, id=document_id)
        return result["_source"]
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Document not found")


TRANSLATION_INDEX = os.getenv("TRANSLATION_HISTORY_INDEX", "language-translations")


class TranslationRecord(BaseModel):
    userId: str = Field(min_length=1, max_length=128)
    sourceLanguageId: str = Field(min_length=1, max_length=128)
    targetLanguageId: str = Field(min_length=1, max_length=128)
    sourceText: str = Field(min_length=1, max_length=20000)
    translatedText: str = Field(min_length=1, max_length=20000)
    notes: list[str] = Field(default_factory=list)


@app.post("/translations", status_code=201)
async def create_translation(payload: TranslationRecord):
    record_id = str(uuid4())
    record = payload.model_dump()
    record.update({"id": record_id, "createdAt": datetime.now(timezone.utc).isoformat()})
    await client.index(index=TRANSLATION_INDEX, id=record_id, document=record, refresh="wait_for")
    return record


@app.get("/translations")
async def list_translations(userId: str, limit: int = 50, offset: int = 0):
    if limit < 1 or limit > 100 or offset < 0:
        raise HTTPException(status_code=400, detail="limit must be 1..100 and offset must be non-negative")
    result = await client.search(
        index=TRANSLATION_INDEX,
        query={"term": {"userId.keyword": userId}},
        sort=[{"createdAt": "desc"}],
        size=limit,
        from_=offset,
    )
    return {"items": [hit["_source"] for hit in result["hits"]["hits"]], "total": result["hits"]["total"]["value"]}


@app.get("/translations/{record_id}")
async def get_translation(record_id: str, userId: str):
    try:
        result = await client.get(index=TRANSLATION_INDEX, id=record_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Translation not found") from None
    if result["_source"].get("userId") != userId:
        raise HTTPException(status_code=404, detail="Translation not found")
    return result["_source"]


@app.put("/translations/{record_id}")
async def update_translation(record_id: str, payload: TranslationRecord):
    try:
        existing = await client.get(index=TRANSLATION_INDEX, id=record_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Translation not found") from None
    if existing["_source"].get("userId") != payload.userId:
        raise HTTPException(status_code=404, detail="Translation not found")
    record = payload.model_dump()
    record.update({"id": record_id, "createdAt": existing["_source"].get("createdAt"), "updatedAt": datetime.now(timezone.utc).isoformat()})
    await client.index(index=TRANSLATION_INDEX, id=record_id, document=record, refresh="wait_for")
    return record


@app.delete("/translations/{record_id}", status_code=204)
async def delete_translation(record_id: str, userId: str):
    try:
        existing = await client.get(index=TRANSLATION_INDEX, id=record_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Translation not found") from None
    if existing["_source"].get("userId") != userId:
        raise HTTPException(status_code=404, detail="Translation not found")
    await client.delete(index=TRANSLATION_INDEX, id=record_id, refresh="wait_for")
    return None
