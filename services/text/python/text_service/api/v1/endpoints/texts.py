from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from pydantic import BaseModel, ConfigDict, Field

from text_service.api.dependencies import get_text_service
from text_service.application.services.text_service import TextNotFoundError, TextService
from text_service.domain.entities.text import TextEntity

router = APIRouter()


class TextCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid", str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=2000)
    content: str = Field(min_length=1, max_length=200_000)
    creator_id: str = Field(alias="creatorId", min_length=1, max_length=128)


class TextUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid", str_strip_whitespace=True)
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=2000)
    content: str | None = Field(default=None, min_length=1, max_length=200_000)


@router.post("", response_model=TextEntity, status_code=status.HTTP_201_CREATED)
async def create_text(
    payload: TextCreate, service: TextService = Depends(get_text_service)
) -> TextEntity:
    return await service.create(
        title=payload.title, description=payload.description,
        content=payload.content, creator_id=payload.creator_id,
    )


@router.get("", response_model=list[TextEntity])
async def list_texts(
    creator_id: str | None = Query(default=None, alias="creatorId"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    service: TextService = Depends(get_text_service),
) -> list[TextEntity]:
    return await service.list(creator_id=creator_id, skip=skip, limit=limit)


@router.get("/search", response_model=list[TextEntity])
async def search_texts(
    q: str = Query(min_length=1, max_length=256),
    creator_id: str | None = Query(default=None, alias="creatorId"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    service: TextService = Depends(get_text_service),
) -> list[TextEntity]:
    return await service.search(q, creator_id=creator_id, skip=skip, limit=limit)


@router.get("/{text_id}", response_model=TextEntity)
async def get_text(
    text_id: str, service: TextService = Depends(get_text_service)
) -> TextEntity:
    try:
        return await service.get(text_id)
    except TextNotFoundError:
        raise HTTPException(status_code=404, detail="Text not found") from None


@router.patch("/{text_id}", response_model=TextEntity)
async def update_text(
    text_id: str, payload: TextUpdate, service: TextService = Depends(get_text_service)
) -> TextEntity:
    changes = payload.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=422, detail="At least one field must be provided")
    try:
        return await service.update(
            text_id,
            title=changes.get("title"),
            description=changes.get("description"),
            clear_description="description" in changes and changes["description"] is None,
            content=changes.get("content"),
        )
    except TextNotFoundError:
        raise HTTPException(status_code=404, detail="Text not found") from None


@router.delete("/{text_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_text(
    text_id: str, service: TextService = Depends(get_text_service)
) -> Response:
    try:
        await service.delete(text_id)
    except TextNotFoundError:
        raise HTTPException(status_code=404, detail="Text not found") from None
    return Response(status_code=status.HTTP_204_NO_CONTENT)
