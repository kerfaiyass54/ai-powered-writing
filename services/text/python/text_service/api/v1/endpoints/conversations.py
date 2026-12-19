from datetime import datetime, timezone
from math import ceil
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, Query, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field, field_validator

from text_service.api.dependencies import get_conversation_repository, get_text_service
from text_service.application.services.text_service import TextNotFoundError, TextService
from text_service.domain.entities.conversation import ConversationEntity
from text_service.domain.repositories.conversation_repository import ConversationRepository

router = APIRouter()


class ConversationIndexRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")
    id: str | None = Field(default=None, min_length=1, max_length=128)
    text_id: str = Field(alias="textId", min_length=1, max_length=128)
    creator_id: str = Field(alias="creatorId", min_length=1, max_length=128)
    content: str = Field(min_length=1, max_length=200_000)
    date: datetime | None = None
    updated_at: datetime | None = Field(default=None, alias="updatedAt")

    @field_validator("content")
    @classmethod
    def require_nonblank_content(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("content must not be blank")
        return value

    @field_validator("id", "text_id", "creator_id")
    @classmethod
    def reject_blank_ids(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("identifier must not be blank")
        return value


@router.post("", response_model=ConversationEntity, status_code=status.HTTP_202_ACCEPTED)
async def index_conversation(
    payload: ConversationIndexRequest,
    repository: ConversationRepository = Depends(get_conversation_repository),
    text_service: TextService = Depends(get_text_service),
) -> ConversationEntity:
    try:
        await text_service.get(payload.text_id)
    except TextNotFoundError:
        raise HTTPException(status_code=404, detail="Text not found") from None

    now = datetime.now(timezone.utc)
    conversation = ConversationEntity(
        id=payload.id or str(uuid4()), textId=payload.text_id, creatorId=payload.creator_id,
        content=payload.content, date=payload.date or now,
        updatedAt=payload.updated_at or now,
    )
    return await repository.index(conversation)


@router.get("/search", response_model=dict)
async def search_conversations(
    text_id: str = Query(alias="textId", min_length=1, max_length=128),
    q: str = Query(default="", max_length=256),
    creator_id: str | None = Query(default=None, alias="creatorId", min_length=1, max_length=128),
    start: datetime | None = Query(default=None, description="Inclusive start timestamp"),
    end: datetime | None = Query(default=None, description="Inclusive end timestamp"),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    sort_by: Literal["date", "updatedAt"] = Query(default="date", alias="sortBy"),
    sort_order: Literal["asc", "desc"] = Query(default="desc", alias="sortOrder"),
    repository: ConversationRepository = Depends(get_conversation_repository),
    text_service: TextService = Depends(get_text_service),
) -> dict:
    try:
        await text_service.get(text_id)
    except TextNotFoundError:
        raise HTTPException(status_code=404, detail="Text not found") from None
    if start and start.tzinfo is None:
        start = start.replace(tzinfo=timezone.utc)
    if end and end.tzinfo is None:
        end = end.replace(tzinfo=timezone.utc)
    if start and end and start > end:
        raise HTTPException(status_code=422, detail="start must be earlier than or equal to end")

    items, total = await repository.search(
        text_id=text_id, query=q, creator_id=creator_id,
        start=start.isoformat() if start else None,
        end=end.isoformat() if end else None,
        page=page, size=size, sort_by=sort_by, sort_order=sort_order,
    )
    return {
        "items": items,
        "page": page,
        "size": size,
        "total": total,
        "pages": ceil(total / size) if total else 0,
    }
