from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from text_service.domain.entities.text import TextEntity
from text_service.domain.repositories.text_repository import TextRepository


class TextNotFoundError(Exception):
    pass


class TextService:
    def __init__(self, repository: TextRepository) -> None:
        self.repository = repository

    async def create(self, *, title: str, description: str | None, content: str, creator_id: str) -> TextEntity:
        entity = TextEntity(
            id=str(uuid4()), title=title.strip(),
            description=description.strip() if description else None,
            content=content, creatorId=creator_id, date=datetime.now(timezone.utc),
        )
        return await self.repository.create(entity)

    async def get(self, text_id: str) -> TextEntity:
        text = await self.repository.get(text_id)
        if text is None:
            raise TextNotFoundError(text_id)
        return text

    async def list(
        self, *, creator_id: str | None, date_from: str | None, date_to: str | None,
        page: int, size: int, sort_by: str, sort_order: str,
    ) -> tuple[list[TextEntity], int]:
        return await self.repository.list(
            creator_id=creator_id, date_from=date_from, date_to=date_to,
            page=page, size=size, sort_by=sort_by, sort_order=sort_order,
        )

    async def search(
        self, query: str, *, creator_id: str | None, date_from: str | None,
        date_to: str | None, page: int, size: int, sort_by: str, sort_order: str,
    ) -> tuple[list[TextEntity], int]:
        return await self.repository.search(
            query, creator_id=creator_id, date_from=date_from, date_to=date_to,
            page=page, size=size, sort_by=sort_by, sort_order=sort_order,
        )

    async def update(
        self, text_id: str, *, title: str | None, description: str | None,
        content: str | None, clear_description: bool = False,
    ) -> TextEntity:
        current = await self.get(text_id)
        changes = {}
        if title is not None:
            changes["title"] = title.strip()
        if clear_description:
            changes["description"] = None
        elif description is not None:
            changes["description"] = description.strip()
        if content is not None:
            changes["content"] = content
        updated = current.model_copy(update=changes)
        result = await self.repository.update(updated)
        if result is None:
            raise TextNotFoundError(text_id)
        return result

    async def delete(self, text_id: str) -> None:
        if not await self.repository.delete(text_id):
            raise TextNotFoundError(text_id)
