from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from text_service.api.dependencies import get_text_service
from text_service.application.services.emotion_models import AnalyzeRequest, analyze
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

    # Model inference and optional explanation run in a worker thread so CPU/network
    # work does not block the Text Service's async event loop.
    analysis = await run_in_threadpool(
        analyze, AnalyzeRequest(text=content, threshold=payload.threshold)
    )
    if (
        not isinstance(analysis, dict)
        or not isinstance(analysis.get("modelId"), str)
        or not isinstance(analysis.get("predictions"), list)
        or not isinstance(analysis.get("allScores"), list)
    ):
        raise HTTPException(status_code=502, detail="Emotion model returned an invalid response")

    created_at = datetime.now(timezone.utc)
    record = {
        "_id": str(uuid4()),
        "recordType": "emotion_analysis",
        "idCreator": text.creator_id,
        "textId": text.id,
        "originalContent": text.content,
        "correctedContent": content,
        "usedCorrectedContent": bool(corrected),
        "modelId": analysis["modelId"],
        "predictions": analysis["predictions"],
        "allScores": analysis["allScores"],
        "agentUsed": bool(analysis.get("agentUsed", False)),
        "agentConclusion": str(analysis.get("agentConclusion", "")),
        "date": created_at,
    }
    await request.app.state.emotion_analysis_collection.insert_one(record)
    record["id"] = record.pop("_id")
    record["date"] = created_at.isoformat()
    return record
