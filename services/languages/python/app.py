import json
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from elasticsearch import AsyncElasticsearch, NotFoundError
import httpx

ES_URL = os.getenv("ELASTICSEARCH_URL", "http://localhost:9200")
INDEX = os.getenv("ELASTICSEARCH_INDEX", "language-texts")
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
