from datetime import datetime, timezone
from uuid import uuid4

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from text_service.api.dependencies import get_text_service
from text_service.application.services.text_service import TextNotFoundError, TextService

router = APIRouter()


class EmotionAnalysisInput(BaseModel):
    correctedContent: str | None = Field(default=None, max_length=20000)
    threshold: float = Field(default=0.35, ge=0.05, le=0.95)


@router.post("/{text_id}/emotion-analysis", status_code=201)
async def analyze_text_emotions(
    text_id: str,
    payload: EmotionAnalysisInput,
    request: Request,
    service: TextService = Depends(get_text_service),
) -> dict:
    """Analyze the approved corrected text, or the original text if no correction was supplied."""
    try:
        text = await service.get(text_id)
    except TextNotFoundError:
        raise HTTPException(status_code=404, detail="Text not found") from None

    corrected = (payload.correctedContent or "").strip()
    content = corrected or text.content
    if not content.strip():
        raise HTTPException(status_code=422, detail="Text content cannot be empty")

    service_url = request.app.state.emotion_service_url.rstrip("/")
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(
                f"{service_url}/api/v1/analyze",
                json={"text": content, "threshold": payload.threshold},
            )
            response.raise_for_status()
            analysis = response.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Emotion analysis service is unavailable") from exc

    created_at = datetime.now(timezone.utc)
    record = {
        "_id": str(uuid4()),
        "idCreator": text.creator_id,
        "textId": text.id,
        "originalContent": text.content,
        "correctedContent": content,
        "usedCorrectedContent": bool(corrected),
        "modelId": analysis.get("modelId"),
        "predictions": analysis.get("predictions", []),
        "allScores": analysis.get("allScores", []),
        "agentUsed": analysis.get("agentUsed", False),
        "agentConclusion": analysis.get("agentConclusion", ""),
        "date": created_at,
    }
    await request.app.state.prediction_collection.insert_one(record)
    record["id"] = record.pop("_id")
    record["date"] = created_at.isoformat()
    return record
