from datetime import datetime, timezone
from math import ceil
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query, Request, status
from pydantic import BaseModel, Field

router = APIRouter()


class DraftInput(BaseModel):
    creatorId: str = Field(min_length=1, max_length=128)
    content: str = Field(min_length=1, max_length=200_000)


class PredictionInput(BaseModel):
    idCreator: str = Field(min_length=1, max_length=128)
    textId: str = Field(min_length=1, max_length=128)
    sentimentIds: list[str] = Field(min_length=1, max_length=50)


class MistakeInput(BaseModel):
    idcreator: str = Field(min_length=1, max_length=128)
    idtext: str = Field(min_length=1, max_length=128)
    correction_description: str = Field(min_length=1, max_length=4_000)


async def _page(collection, page: int, size: int, query: dict) -> dict:
    total = await collection.count_documents(query)
    cursor = (
        collection.find(query)
        .sort([("date", -1), ("_id", -1)])
        .skip((page - 1) * size)
        .limit(size)
    )

    items = []
    async for document in cursor:
        document["id"] = str(document.pop("_id"))
        items.append(document)

    return {
        "items": items,
        "page": page,
        "size": size,
        "total": total,
        "pages": ceil(total / size) if total else 0,
    }


@router.post("/drafts", status_code=status.HTTP_201_CREATED)
async def create_draft(payload: DraftInput, request: Request):
    document = {
        "_id": str(uuid4()),
        "creatorId": payload.creatorId.strip(),
        "content": payload.content,
        "date": datetime.now(timezone.utc),
    }
    await request.app.state.draft_collection.insert_one(document)
    document["id"] = document.pop("_id")
    return document


@router.get("/drafts")
async def list_drafts(
    request: Request,
    creatorId: str | None = None,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
):
    filters = {"creatorId": creatorId} if creatorId else {}
    return await _page(request.app.state.draft_collection, page, size, filters)


@router.delete("/drafts/{draft_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_draft(draft_id: str, request: Request):
    result = await request.app.state.draft_collection.delete_one({"_id": draft_id})
    if not result.deleted_count:
        raise HTTPException(status_code=404, detail="Draft not found")


@router.post("/predictions", status_code=status.HTTP_201_CREATED)
async def create_prediction(payload: PredictionInput, request: Request):
    text = await request.app.state.text_repository.get(payload.textId)
    if not text:
        raise HTTPException(status_code=404, detail="Text not found")

    sentiment_ids = list(dict.fromkeys(payload.sentimentIds))
    found_count = await request.app.state.sentiment_collection.count_documents(
        {"_id": {"$in": sentiment_ids}}
    )
    if found_count != len(sentiment_ids):
        raise HTTPException(
            status_code=422,
            detail="One or more sentimentIds do not exist",
        )

    document = {
        "_id": str(uuid4()),
        "idCreator": payload.idCreator,
        "textId": payload.textId,
        "sentimentIds": sentiment_ids,
    }
    await request.app.state.prediction_collection.insert_one(document)
    document["id"] = document.pop("_id")
    return document


@router.get("/predictions")
async def list_predictions(
    request: Request,
    textId: str | None = None,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
):
    filters = {"textId": textId} if textId else {}
    return await _page(request.app.state.prediction_collection, page, size, filters)


@router.post("/mistakes", status_code=status.HTTP_201_CREATED)
async def create_mistake(payload: MistakeInput, request: Request):
    text = await request.app.state.text_repository.get(payload.idtext)
    if not text:
        raise HTTPException(status_code=404, detail="Text not found")

    document = {
        "_id": str(uuid4()),
        "idcreator": payload.idcreator,
        "idtext": payload.idtext,
        "correction_description": payload.correction_description,
    }
    await request.app.state.mistake_collection.insert_one(document)
    document["id"] = document.pop("_id")
    return document


@router.get("/mistakes")
async def list_mistakes(
    request: Request,
    idtext: str | None = None,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
):
    filters = {"idtext": idtext} if idtext else {}
    return await _page(request.app.state.mistake_collection, page, size, filters)
