import csv
import io
from datetime import datetime, timezone
from math import ceil
from typing import Literal

from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile, status
from pydantic import BaseModel, ConfigDict, Field, field_validator

from text_service.api.dependencies import get_text_service
from text_service.application.services.text_service import TextNotFoundError, TextService
from text_service.domain.entities.text import TextEntity

router = APIRouter()


class TextCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")
    title: str = Field(min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=2000)
    content: str = Field(min_length=1, max_length=200_000)
    creator_id: str = Field(alias="creatorId", min_length=1, max_length=128)

    @field_validator("title", "creator_id")
    @classmethod
    def reject_blank_identifiers(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("must not be blank")
        return value

    @field_validator("content")
    @classmethod
    def require_nonblank_content(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("content must not be blank")
        return value

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        return (value.strip() or None) if value is not None else None


class TextUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=2000)
    content: str | None = Field(default=None, min_length=1, max_length=200_000)

    @field_validator("title")
    @classmethod
    def reject_blank_title(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("title must not be blank")
        return value

    @field_validator("content")
    @classmethod
    def require_nonblank_content(cls, value: str | None) -> str | None:
        if value is not None and not value.strip():
            raise ValueError("content must not be blank")
        return value

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        return (value.strip() or None) if value is not None else None


def _page(items: list[TextEntity], total: int, page: int, size: int) -> dict:
    return {
        "items": items,
        "page": page,
        "size": size,
        "total": total,
        "pages": ceil(total / size) if total else 0,
    }


def _date_filter(value: datetime | None) -> str | None:
    if value is None:
        return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.isoformat()


@router.get("", response_model=dict)
async def list_texts(
    creator_id: str | None = Query(default=None, alias="creatorId", min_length=1, max_length=128),
    date_from: datetime | None = Query(default=None, alias="dateFrom"),
    date_to: datetime | None = Query(default=None, alias="dateTo"),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    sort_by: Literal["date", "title", "creatorId"] = Query(default="date", alias="sortBy"),
    sort_order: Literal["asc", "desc"] = Query(default="desc", alias="sortOrder"),
    service: TextService = Depends(get_text_service),
) -> dict:
    if date_from and date_to and date_from > date_to:
        raise HTTPException(status_code=422, detail="dateFrom must be earlier than or equal to dateTo")
    items, total = await service.list(
        creator_id=creator_id, date_from=_date_filter(date_from), date_to=_date_filter(date_to),
        page=page, size=size, sort_by=sort_by, sort_order=sort_order,
    )
    return _page(items, total, page, size)


@router.get("/search", response_model=dict)
async def search_texts(
    q: str = Query(min_length=1, max_length=256),
    creator_id: str | None = Query(default=None, alias="creatorId", min_length=1, max_length=128),
    date_from: datetime | None = Query(default=None, alias="dateFrom"),
    date_to: datetime | None = Query(default=None, alias="dateTo"),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    sort_by: Literal["relevance", "date", "title", "creatorId"] = Query(default="relevance", alias="sortBy"),
    sort_order: Literal["asc", "desc"] = Query(default="desc", alias="sortOrder"),
    service: TextService = Depends(get_text_service),
) -> dict:
    if date_from and date_to and date_from > date_to:
        raise HTTPException(status_code=422, detail="dateFrom must be earlier than or equal to dateTo")
    items, total = await service.search(
        q, creator_id=creator_id, date_from=_date_filter(date_from), date_to=_date_filter(date_to),
        page=page, size=size, sort_by=sort_by, sort_order=sort_order,
    )
    return _page(items, total, page, size)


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



@router.post("/import/csv/preview", response_model=dict)
async def preview_csv_import(
    file: UploadFile = File(...),
) -> dict:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=415, detail="Upload a .csv file")
    raw = await file.read(5_000_001)
    if len(raw) > 5_000_000:
        raise HTTPException(status_code=413, detail="CSV file must be 5 MB or smaller")
    try:
        decoded = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(status_code=422, detail="CSV must use UTF-8 encoding") from None

    reader = csv.DictReader(io.StringIO(decoded, newline=""))
    required = {"title", "description", "content", "creatorId"}
    headers = set(reader.fieldnames or [])
    missing = sorted(required - headers)
    if missing:
        raise HTTPException(
            status_code=422,
            detail={"message": "CSV is missing required columns", "missingColumns": missing},
        )

    rows = []
    for line_number, row in enumerate(reader, start=2):
        if line_number > 502:
            raise HTTPException(status_code=413, detail="CSV may contain at most 500 data rows")
        try:
            payload = TextCreate.model_validate({
                "title": row.get("title"),
                "description": row.get("description") or None,
                "content": row.get("content"),
                "creatorId": row.get("creatorId"),
            })
            rows.append({"lineNumber": line_number, "valid": True, "text": payload.model_dump(by_alias=True), "errors": []})
        except Exception as exc:
            errors = []
            if hasattr(exc, "errors"):
                errors = [
                    {"field": ".".join(str(part) for part in error["loc"]), "message": error["msg"]}
                    for error in exc.errors()
                ]
            rows.append({"lineNumber": line_number, "valid": False, "text": None, "errors": errors})

    valid = sum(1 for row in rows if row["valid"])
    return {
        "filename": file.filename,
        "totalRows": len(rows),
        "validRows": valid,
        "invalidRows": len(rows) - valid,
        "items": rows,
    }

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
