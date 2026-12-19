from __future__ import annotations

from typing import Any

from pymongo import ASCENDING, DESCENDING, ReturnDocument
from pymongo.asynchronous.collection import AsyncCollection

from text_service.domain.entities.text import TextEntity


class MongoTextRepository:
    def __init__(self, collection: AsyncCollection[dict[str, Any]]) -> None:
        self.collection = collection

    async def ensure_indexes(self) -> None:
        await self.collection.create_index(
            [("creatorId", ASCENDING), ("date", DESCENDING)], name="creator_date_idx"
        )
        await self.collection.create_index(
            [("title", "text"), ("description", "text"), ("content", "text")],
            name="text_search_idx",
        )

    @staticmethod
    def _to_entity(document: dict[str, Any]) -> TextEntity:
        data = dict(document)
        data.pop("score", None)
        data["id"] = str(data.pop("_id"))
        return TextEntity.model_validate(data)

    async def create(self, text: TextEntity) -> TextEntity:
        document = text.model_dump(by_alias=True)
        document["_id"] = document.pop("id")
        await self.collection.insert_one(document)
        return text

    async def get(self, text_id: str) -> TextEntity | None:
        document = await self.collection.find_one({"_id": text_id})
        return self._to_entity(document) if document else None

    async def list(self, *, creator_id: str | None, skip: int, limit: int) -> list[TextEntity]:
        query = {"creatorId": creator_id} if creator_id else {}
        cursor = self.collection.find(query).sort("date", DESCENDING).skip(skip).limit(limit)
        return [self._to_entity(item) async for item in cursor]

    async def search(self, query: str, *, creator_id: str | None, skip: int, limit: int) -> list[TextEntity]:
        filters: dict[str, Any] = {"$text": {"$search": query}}
        if creator_id:
            filters["creatorId"] = creator_id
        cursor = (
            self.collection.find(filters, {
                "score": {"$meta": "textScore"},
                "title": 1,
                "description": 1,
                "content": 1,
                "creatorId": 1,
                "date": 1,
            })
            .sort([("score", {"$meta": "textScore"}), ("date", DESCENDING)])
            .skip(skip).limit(limit)
        )
        return [self._to_entity(item) async for item in cursor]

    async def update(self, text: TextEntity) -> TextEntity | None:
        document = text.model_dump(by_alias=True, exclude={"id", "date"})
        result = await self.collection.find_one_and_update(
            {"_id": text.id}, {"$set": document}, return_document=ReturnDocument.AFTER
        )
        return self._to_entity(result) if result else None

    async def delete(self, text_id: str) -> bool:
        result = await self.collection.delete_one({"_id": text_id})
        return result.deleted_count == 1
