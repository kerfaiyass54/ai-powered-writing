from math import ceil
from typing import Literal
from fastapi import APIRouter, Depends, Query, status
from pydantic import BaseModel, ConfigDict, Field, field_validator
from text_service.api.dependencies import get_draft_service
from text_service.application.services.draft_service import DraftService
from text_service.domain.entities.draft import DraftEntity

router = APIRouter()

class DraftCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")
    creator_id: str = Field(alias="creatorId", min_length=1, max_length=128)
    content: str = Field(min_length=1, max_length=200_000)

    @field_validator("creator_id", "content")
    @classmethod
    def reject_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("must not be blank")
        return value

@router.post("", response_model=DraftEntity, status_code=status.HTTP_201_CREATED)
async def create_draft(payload: DraftCreate, service: DraftService = Depends(get_draft_service)):
    return await service.create(**payload.model_dump())

@router.get("", response_model=dict)
async def list_drafts(
    creator_id: str = Query(alias="creatorId", min_length=1, max_length=128),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    sort_order: Literal["asc", "desc"] = Query(default="desc", alias="sortOrder"),
    service: DraftService = Depends(get_draft_service),
):
    items, total = await service.list_by_creator(
        creator_id=creator_id, page=page, size=size, sort_order=sort_order
    )
    return {"items": items, "page": page, "size": size, "total": total,
            "pages": ceil(total / size) if total else 0}
