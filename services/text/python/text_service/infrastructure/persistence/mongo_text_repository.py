from __future__ import annotations

from datetime import datetime
from typing import Any

from pymongo import ASCENDING, DESCENDING, ReturnDocument
from pymongo.asynchronous.collection import AsyncCollection

from text_service.domain.entities.text import TextEntity


class MongoTextRepository:
    SORT_FIELDS = {"date": "date", "title": "title", "creatorId": "creatorId"}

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

    @staticmethod
    def _date_filters(date_from: str | None, date_to: str | None) -> dict[str, Any]:
        date_range: dict[str, datetime] = {}
        if date_from:
            date_range["$gte"] = datetime.fromisoformat(date_from)
        if date_to:
            date_range["$lte"] = datetime.fromisoformat(date_to)
        return {"date": date_range} if date_range else {}

    @staticmethod
    def _sort(sort_by: str, sort_order: str) -> list[tuple[str, int]]:
        fields = {"date": "date", "title": "title", "creatorId": "creatorId"}
        return [(fields[sort_by], ASCENDING if sort_order == "asc" else DESCENDING), ("_id", ASCENDING)]

    async def create(self, text: TextEntity) -> TextEntity:
        document = text.model_dump(by_alias=True)
        document["_id"] = document.pop("id")
        await self.collection.insert_one(document)
        return text

    async def get(self, text_id: str) -> TextEntity | None:
        document = await self.collection.find_one({"_id": text_id})
        return self._to_entity(document) if document else None

    async def list(
        self, *, creator_id: str | None, date_from: str | None, date_to: str | None,
        page: int, size: int, sort_by: str, sort_order: str,
    ) -> tuple[list[TextEntity], int]:
        filters = self._date_filters(date_from, date_to)
        if creator_id:
            filters["creatorId"] = creator_id
        total = await self.collection.count_documents(filters)
        cursor = (
            self.collection.find(filters).sort(self._sort(sort_by, sort_order))
            .skip((page - 1) * size).limit(size)
        )
        items = [self._to_entity(item) async for item in cursor]
        return items, total

    async def search(
        self, query: str, *, creator_id: str | None, date_from: str | None,
        date_to: str | None, page: int, size: int, sort_by: str, sort_order: str,
    ) -> tuple[list[TextEntity], int]:
        filters: dict[str, Any] = {"$text": {"$search": query}}
        filters.update(self._date_filters(date_from, date_to))
        if creator_id:
            filters["creatorId"] = creator_id
        total = await self.collection.count_documents(filters)
        projection = {
            "score": {"$meta": "textScore"}, "title": 1, "description": 1,
            "content": 1, "creatorId": 1, "date": 1,
        }
        sort = (
            [("score", {"$meta": "textScore"}), ("date", DESCENDING)]
            if sort_by == "relevance" else self._sort(sort_by, sort_order)
        )
        cursor = self.collection.find(filters, projection).sort(sort).skip((page - 1) * size).limit(size)
        items = [self._to_entity(item) async for item in cursor]
        return items, total

    async def update(self, text: TextEntity) -> TextEntity | None:
        document = text.model_dump(by_alias=True, exclude={"id", "date"})
        result = await self.collection.find_one_and_update(
            {"_id": text.id}, {"$set": document}, return_document=ReturnDocument.AFTER
        )
        return self._to_entity(result) if result else None

    async def delete(self, text_id: str) -> bool:
        result = await self.collection.delete_one({"_id": text_id})
        return result.deleted_count == 1
