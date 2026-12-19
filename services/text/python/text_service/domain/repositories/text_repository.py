from __future__ import annotations

from typing import Protocol

from text_service.domain.entities.text import TextEntity


class TextRepository(Protocol):
    async def create(self, text: TextEntity) -> TextEntity: ...
    async def get(self, text_id: str) -> TextEntity | None: ...
    async def list(
        self, *, creator_id: str | None, date_from: str | None, date_to: str | None,
        page: int, size: int, sort_by: str, sort_order: str,
    ) -> tuple[list[TextEntity], int]: ...
    async def search(
        self, query: str, *, creator_id: str | None, date_from: str | None,
        date_to: str | None, page: int, size: int, sort_by: str, sort_order: str,
    ) -> tuple[list[TextEntity], int]: ...
    async def update(self, text: TextEntity) -> TextEntity | None: ...
    async def delete(self, text_id: str) -> bool: ...
