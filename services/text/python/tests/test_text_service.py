from __future__ import annotations

from datetime import timezone

import pytest

from text_service.application.services.text_service import TextNotFoundError, TextService
from text_service.domain.entities.text import TextEntity


class InMemoryTextRepository:
    def __init__(self) -> None:
        self.items: dict[str, TextEntity] = {}

    async def create(self, text: TextEntity) -> TextEntity:
        self.items[text.id] = text
        return text

    async def get(self, text_id: str) -> TextEntity | None:
        return self.items.get(text_id)

    async def list(self, *, creator_id: str | None, skip: int, limit: int) -> list[TextEntity]:
        items = list(self.items.values())
        if creator_id:
            items = [item for item in items if item.creator_id == creator_id]
        return items[skip : skip + limit]

    async def search(self, query: str, *, creator_id: str | None, skip: int, limit: int) -> list[TextEntity]:
        items = [
            item for item in self.items.values()
            if query.casefold() in (item.title + " " + item.content).casefold()
        ]
        if creator_id:
            items = [item for item in items if item.creator_id == creator_id]
        return items[skip : skip + limit]

    async def update(self, text: TextEntity) -> TextEntity | None:
        if text.id not in self.items:
            return None
        self.items[text.id] = text
        return text

    async def delete(self, text_id: str) -> bool:
        return self.items.pop(text_id, None) is not None


@pytest.mark.asyncio
async def test_create_get_update_and_delete_text() -> None:
    service = TextService(InMemoryTextRepository())
    created = await service.create(
        title="  Draft title  ", description="A description",
        content="First version", creator_id="creator-1",
    )
    assert created.title == "Draft title"
    assert created.creator_id == "creator-1"
    assert created.date.tzinfo == timezone.utc
    assert await service.get(created.id) == created

    updated = await service.update(
        created.id, title="Final title", description=None, content="Revised content"
    )
    assert updated.title == "Final title"
    assert updated.content == "Revised content"
    assert updated.date == created.date

    await service.delete(created.id)
    with pytest.raises(TextNotFoundError):
        await service.get(created.id)


@pytest.mark.asyncio
async def test_list_filters_by_creator_and_paginates() -> None:
    service = TextService(InMemoryTextRepository())
    for index in range(3):
        await service.create(
            title=f"Text {index}", description=None, content="Content",
            creator_id="creator-a" if index < 2 else "creator-b",
        )
    results = await service.list(creator_id="creator-a", skip=1, limit=1)
    assert len(results) == 1
    assert results[0].creator_id == "creator-a"
