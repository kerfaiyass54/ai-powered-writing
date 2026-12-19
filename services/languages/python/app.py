import os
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
