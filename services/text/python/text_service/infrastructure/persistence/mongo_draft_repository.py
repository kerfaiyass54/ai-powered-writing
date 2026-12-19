from typing import Any
from pymongo import ASCENDING, DESCENDING
from pymongo.asynchronous.collection import AsyncCollection
from text_service.domain.entities.draft import DraftEntity

class MongoDraftRepository:
    def __init__(self, collection: AsyncCollection[dict[str, Any]]) -> None:
        self.collection = collection

    async def ensure_indexes(self) -> None:
        await self.collection.create_index([("creatorId", ASCENDING), ("date", DESCENDING)],
                                           name="creator_drafts_date_idx")

    @staticmethod
    def _entity(document: dict[str, Any]) -> DraftEntity:
        data = dict(document)
        data["id"] = str(data.pop("_id"))
        return DraftEntity.model_validate(data)

    async def create(self, draft: DraftEntity) -> DraftEntity:
        document = draft.model_dump(by_alias=True)
        document["_id"] = document.pop("id")
        await self.collection.insert_one(document)
        return draft

    async def list_by_creator(self, *, creator_id: str, page: int, size: int,
                              sort_order: str) -> tuple[list[DraftEntity], int]:
        filters = {"creatorId": creator_id}
        total = await self.collection.count_documents(filters)
        direction = ASCENDING if sort_order == "asc" else DESCENDING
        cursor = self.collection.find(filters).sort([("date", direction), ("_id", ASCENDING)])
        cursor = cursor.skip((page - 1) * size).limit(size)
        return [self._entity(doc) async for doc in cursor], total
