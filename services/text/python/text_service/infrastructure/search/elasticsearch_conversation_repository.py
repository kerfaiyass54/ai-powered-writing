from typing import Any

from elasticsearch import AsyncElasticsearch

from text_service.domain.entities.conversation import ConversationEntity


class ElasticsearchConversationRepository:
    def __init__(self, client: AsyncElasticsearch, index: str) -> None:
        self.client = client
        self.index_name = index

    async def ensure_index(self) -> None:
        exists = await self.client.indices.exists(index=self.index_name)
        if not exists:
            await self.client.indices.create(
                index=self.index_name,
                mappings={
                    "properties": {
                        "id": {"type": "keyword"},
                        "textId": {"type": "keyword"},
                        "creatorId": {"type": "keyword"},
                        "content": {"type": "text"},
                        "date": {"type": "date"},
                        "updatedAt": {"type": "date"},
                    }
                },
            )

    async def index(self, conversation: ConversationEntity) -> ConversationEntity:
        await self.client.index(
            index=self.index_name,
            id=conversation.id,
            document=conversation.model_dump(by_alias=True),
            refresh="wait_for",
        )
        return conversation

    async def search(
        self, *, text_id: str, query: str, start: str | None, end: str | None,
        skip: int, limit: int,
    ) -> tuple[list[ConversationEntity], int]:
        filters: list[dict[str, Any]] = [{"term": {"textId": text_id}}]
        date_range: dict[str, str] = {}
        if start:
            date_range["gte"] = start
        if end:
            date_range["lte"] = end
        if date_range:
            filters.append({"range": {"date": date_range}})

        result = await self.client.search(
            index=self.index_name,
            from_=skip,
            size=limit,
            query={
                "bool": {
                    "filter": filters,
                    "must": [{"match": {"content": {"query": query, "operator": "and"}}}]
                    if query.strip() else [{"match_all": {}}],
                }
            },
            sort=[{"date": {"order": "desc"}}],
        )
        hits = result["hits"]["hits"]
        entities = [ConversationEntity.model_validate(hit["_source"]) for hit in hits]
        total = result["hits"]["total"]
        count = total["value"] if isinstance(total, dict) else total
        return entities, count
