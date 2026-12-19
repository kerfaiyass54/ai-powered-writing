from typing import Any

from pymongo import ASCENDING, DESCENDING, ReturnDocument
from pymongo.asynchronous.collection import AsyncCollection

from grammar_service.domain.entities.grammar_rule import GrammarRule


class MongoGrammarRuleRepository:
    SORT_FIELDS = {"title": "title", "level": "level", "createdAt": "createdAt", "updatedAt": "updatedAt"}

    def __init__(self, collection: AsyncCollection[dict[str, Any]]) -> None:
        self.collection = collection

    async def ensure_indexes(self) -> None:
        await self.collection.create_index("title", unique=True, name="grammar_rule_title_unique")
        await self.collection.create_index([("level", ASCENDING), ("createdAt", DESCENDING)], name="level_created_idx")

    @staticmethod
    def _entity(document: dict[str, Any] | None) -> GrammarRule | None:
        if document is None:
            return None
        data = dict(document)
        data["id"] = str(data.pop("_id"))
        return GrammarRule.model_validate(data)

    async def create(self, rule: GrammarRule) -> GrammarRule:
        document = rule.model_dump(by_alias=True)
        document["_id"] = document.pop("id")
        await self.collection.insert_one(document)
        return rule

    async def get(self, rule_id: str) -> GrammarRule | None:
        return self._entity(await self.collection.find_one({"_id": rule_id}))

    async def list(self, *, page: int, size: int, level: str | None,
                   query: str | None, sort_by: str, sort_order: str) -> tuple[list[GrammarRule], int]:
        filters: dict[str, Any] = {}
        if level:
            filters["level"] = level
        if query:
            filters["$or"] = [
                {"title": {"$regex": query, "$options": "i"}},
                {"description": {"$regex": query, "$options": "i"}},
            ]
        total = await self.collection.count_documents(filters)
        direction = ASCENDING if sort_order == "asc" else DESCENDING
        cursor = self.collection.find(filters).sort([(self.SORT_FIELDS[sort_by], direction), ("_id", ASCENDING)])
        cursor = cursor.skip((page - 1) * size).limit(size)
        items = [self._entity(doc) async for doc in cursor]
        return [item for item in items if item is not None], total

    async def update(self, rule: GrammarRule) -> GrammarRule | None:
        document = rule.model_dump(by_alias=True, exclude={"id", "createdAt"})
        result = await self.collection.find_one_and_update(
            {"_id": rule.id}, {"$set": document}, return_document=ReturnDocument.AFTER
        )
        return self._entity(result)

    async def delete(self, rule_id: str) -> bool:
        result = await self.collection.delete_one({"_id": rule_id})
        return result.deleted_count == 1
