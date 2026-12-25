import json
import os
from datetime import datetime, timezone
from uuid import uuid4
import re
from contextlib import asynccontextmanager
from typing import Any
from uuid import uuid4

import httpx
from elasticsearch import AsyncElasticsearch, NotFoundError
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from elasticsearch import AsyncElasticsearch, NotFoundError
import httpx

ES_URL = os.getenv("ELASTICSEARCH_URL", "http://localhost:9200")
INDEX = os.getenv("ELASTICSEARCH_INDEX", "language-texts")
DOCUMENT_INDEX = os.getenv("LANGUAGE_DOCUMENT_INDEX", INDEX)
TERM_INDEX = os.getenv("LANGUAGE_TERM_INDEX", "language-terms")
TRANSLATION_INDEX = os.getenv("TRANSLATION_HISTORY_INDEX", "language-translations")

ES_URL = os.getenv("ELASTICSEARCH_URL", "http://localhost:9200")
DOCUMENT_INDEX = os.getenv("LANGUAGE_DOCUMENT_INDEX", "language-texts")
TERM_INDEX = os.getenv("LANGUAGE_TERM_INDEX", "language-terms")
LANGUAGE_API_URL = os.getenv("LANGUAGE_API_URL", "http://localhost:8081/api")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
AGENT_MODEL = os.getenv("LANGUAGE_AGENT_MODEL", "gpt-4o-mini")
AGENT_BASE_URL = os.getenv("LANGUAGE_AGENT_BASE_URL", "https://api.openai.com/v1").rstrip("/")
client: AsyncElasticsearch | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global client
    client = AsyncElasticsearch(ES_URL)
    yield
    await client.close()


app = FastAPI(title="Language RAG and terminology service", version="0.2.0", lifespan=lifespan)


class DocumentInput(BaseModel):
    id: str | None = None
    languageId: str = Field(min_length=1, max_length=128)
    title: str = Field(min_length=1, max_length=300)
    source: str | None = Field(default=None, max_length=1000)
    text: str = Field(min_length=20, max_length=200000)


class SearchInput(BaseModel):
    languageId: str = Field(min_length=1)
    query: str = Field(min_length=2, max_length=2000)
    limit: int = Field(default=5, ge=1, le=20)


class ExtractTermsInput(BaseModel):
    languageId: str = Field(min_length=1)
    documentId: str = Field(min_length=1)
    limit: int = Field(default=20, ge=1, le=100)


def chunk_text(text: str, size: int = 1200, overlap: int = 160) -> list[str]:
    normalized = re.sub(r"\\s+", " ", text).strip()
    if not normalized:
        return []
    chunks = []
    start = 0
    while start < len(normalized):
        end = min(start + size, len(normalized))
        if end < len(normalized):
            boundary = normalized.rfind(" ", start + size // 2, end)
            if boundary > start:
                end = boundary
        chunks.append(normalized[start:end].strip())
        if end >= len(normalized):
            break
        start = max(end - overlap, start + 1)
    return chunks


@app.get("/health")
async def health():
    return {"status": "ok", "elasticsearch": await client.ping()}


@app.post("/rag/documents", status_code=201)
async def ingest_document(payload: DocumentInput):
    document_id = payload.id or str(uuid4())
    chunks = chunk_text(payload.text)
    if not chunks:
        raise HTTPException(status_code=422, detail="Document has no readable text")
    operations: list[dict[str, Any]] = []
    for position, chunk in enumerate(chunks):
        chunk_id = f"{document_id}-{position}"
        operations.extend([
            {"index": {"_index": DOCUMENT_INDEX, "_id": chunk_id}},
            {
                "documentId": document_id,
                "languageId": payload.languageId,
                "title": payload.title,
                "source": payload.source,
                "chunk": position,
                "content": chunk,
            },
        ])
    result = await client.bulk(operations=operations, refresh="wait_for")
    if result.get("errors"):
        raise HTTPException(status_code=502, detail="Some document chunks could not be indexed")
    return {"id": document_id, "languageId": payload.languageId, "chunks": len(chunks)}


@app.get("/rag/documents/{document_id}")
async def get_document(document_id: str):
    result = await client.search(
        index=DOCUMENT_INDEX,
        query={"term": {"documentId.keyword": document_id}},
        size=1000,
        sort=[{"chunk": "asc"}],
    )
    hits = result["hits"]["hits"]
    if not hits:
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
        raise HTTPException(status_code=404, detail="Document not found")


class ProofreadRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    languageId: str = Field(min_length=1, max_length=128)


@app.post("/proofread")
async def proofread(payload: ProofreadRequest):
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=503, detail="Proofreading agent is not configured")
    prompt = (
        "Review the supplied text in the specified language. Identify only clear "
        "language issues: spelling, grammar, punctuation, word choice, agreement, "
        "and sentence order/structure. Preserve the author's meaning and style. "
        "Do not rewrite merely for preference. Return JSON with correctedText and "
        "mistakes. Each mistake must contain category, original, suggestion, "
        "explanation, and start/end character offsets in the original text. "
        "If there are no mistakes, return the original text and an empty array.\n"
        f"Language id: {payload.languageId}\nText:\n{payload.text}"
    )
    async with httpx.AsyncClient(timeout=60) as session:
        response = await session.post(
            f"{AGENT_BASE_URL}/chat/completions",
            headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
            json={
                "model": AGENT_MODEL,
                "temperature": 0.1,
                "messages": [
                    {"role": "system", "content": "You are a careful language proofreader. Return valid JSON only."},
                    {"role": "user", "content": prompt},
                ],
            },
        )
    if response.is_error:
        raise HTTPException(status_code=502, detail="Proofreading provider failed")
    raw = response.json()["choices"][0]["message"]["content"]
    try:
        result = json.loads(raw)
        corrected = str(result["correctedText"])
        mistakes = result["mistakes"]
        if not isinstance(mistakes, list):
            raise ValueError("mistakes must be a list")
        normalized = []
        for mistake in mistakes:
            if not isinstance(mistake, dict):
                continue
            category = str(mistake.get("category", "grammar"))
            if category not in {"spelling", "grammar", "punctuation", "word-choice", "sentence-order", "style"}:
                category = "grammar"
            original = str(mistake.get("original", ""))
            suggestion = str(mistake.get("suggestion", ""))
            start = int(mistake.get("start", 0))
            end = int(mistake.get("end", 0))
            if not original or not suggestion or start < 0 or end <= start or end > len(payload.text):
                continue
            if payload.text[start:end] != original:
                continue
            normalized.append({
                "category": category,
                "original": original,
                "suggestion": suggestion,
                "explanation": str(mistake.get("explanation", "")),
                "start": start,
                "end": end,
            })
    except (KeyError, TypeError, ValueError, json.JSONDecodeError):
        raise HTTPException(status_code=502, detail="Proofreading agent returned invalid JSON") from None
    return {
        "languageId": payload.languageId,
        "originalText": payload.text,
        "correctedText": corrected,
        "mistakes": normalized,
        "mistakeCount": len(normalized),
    }
