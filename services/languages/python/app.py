import json
import os
from datetime import datetime, timezone
from uuid import uuid4
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from elasticsearch import AsyncElasticsearch, NotFoundError
import httpx

ES_URL = os.getenv("ELASTICSEARCH_URL", "http://localhost:9200")
INDEX = os.getenv("ELASTICSEARCH_INDEX", "language-texts")
DOCUMENT_INDEX = os.getenv("LANGUAGE_DOCUMENT_INDEX", INDEX)
TERM_INDEX = os.getenv("LANGUAGE_TERM_INDEX", "language-terms")
TRANSLATION_INDEX = os.getenv("TRANSLATION_HISTORY_INDEX", "language-translations")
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


class TranslationRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    sourceLanguageId: str = Field(min_length=1, max_length=128)
    targetLanguageId: str = Field(min_length=1, max_length=128)
    tone: str = Field(default="natural", max_length=80)
    userId: str | None = Field(default=None, max_length=128)


@app.post("/translate")
async def translate(payload: TranslationRequest):
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=503, detail="Translation agent is not configured")
    context_result = await client.search(
        index=DOCUMENT_INDEX,
        query={
            "bool": {
                "must": [{"match": {"content": payload.text}}],
                "filter": [{"term": {"languageId.keyword": payload.targetLanguageId}}],
            }
        },
        size=5,
    )
    term_result = await client.search(
        index=TERM_INDEX,
        query={
            "bool": {
                "must": [{"multi_match": {"query": payload.text, "fields": ["meaning", "synonym"]}}],
                "filter": [{"term": {"languageId.keyword": payload.targetLanguageId}}],
            }
        },
        size=10,
    )
    references = [
        {"title": hit["_source"].get("title", "Reference"), "content": hit["_source"].get("content", "")}
        for hit in context_result["hits"]["hits"]
    ]
    terms = [hit["_source"] for hit in term_result["hits"]["hits"]]
    prompt = (
        "Translate the text accurately. Use the supplied terminology and references "
        "when relevant, preserve names and formatting, and do not add explanations "
        "unless needed to resolve ambiguity. Return JSON with translatedText and "
        "notes (an array of short strings). Do not claim certainty where the context "
        "is ambiguous.\n"
        f"Source language id: {payload.sourceLanguageId}\n"
        f"Target language id: {payload.targetLanguageId}\n"
        f"Tone: {payload.tone}\n"
        f"Reference documents: {json.dumps(references, ensure_ascii=False)}\n"
        f"Terminology: {json.dumps(terms, ensure_ascii=False)}\n"
        f"Text: {payload.text}"
    )
    async with httpx.AsyncClient(timeout=60) as session:
        response = await session.post(
            f"{AGENT_BASE_URL}/chat/completions",
            headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
            json={
                "model": AGENT_MODEL,
                "temperature": 0.2,
                "messages": [
                    {"role": "system", "content": "You are a professional translation assistant. Return valid JSON only."},
                    {"role": "user", "content": prompt},
                ],
            },
        )
    if response.is_error:
        raise HTTPException(status_code=502, detail="Translation provider failed")
    raw = response.json()["choices"][0]["message"]["content"]
    try:
        result = json.loads(raw)
        translated = str(result["translatedText"]).strip()
        notes = result.get("notes", [])
    except (KeyError, TypeError, json.JSONDecodeError):
        raise HTTPException(status_code=502, detail="Translation agent returned invalid JSON") from None
    if not translated:
        raise HTTPException(status_code=502, detail="Translation agent returned empty text")
    history_id = None
    if payload.userId and payload.userId.strip():
        history_id = str(uuid4())
        record = {
            "id": history_id,
            "userId": payload.userId.strip(),
            "sourceLanguageId": payload.sourceLanguageId,
            "targetLanguageId": payload.targetLanguageId,
            "sourceText": payload.text,
            "translatedText": translated,
            "notes": notes if isinstance(notes, list) else [],
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        await client.index(index=TRANSLATION_INDEX, id=history_id, document=record, refresh="wait_for")
    return {
        "translatedText": translated,
        "notes": notes if isinstance(notes, list) else [],
        "sourceLanguageId": payload.sourceLanguageId,
        "targetLanguageId": payload.targetLanguageId,
        "referencesUsed": len(references),
        "termsUsed": len(terms),
        "historyId": history_id,
    }
