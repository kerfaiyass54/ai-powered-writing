from datetime import datetime, timezone

import pytest

from text_service.application.services.draft_service import DraftService


class MemoryDraftRepository:
    def __init__(self):
        self.items = {}

    async def create(self, draft):
        self.items[draft.id] = draft
        return draft

    async def list_by_creator(self, *, creator_id, page, size, sort_order):
        items = [item for item in self.items.values() if item.creator_id == creator_id]
        items.sort(key=lambda item: item.date, reverse=sort_order == "desc")
        total = len(items)
        offset = (page - 1) * size
        return items[offset:offset + size], total


@pytest.mark.asyncio
async def test_drafts_are_owned_and_paginated_by_creator():
    repository = MemoryDraftRepository()
    service = DraftService(repository)

    await service.create(creator_id="writer-a", content="First saved draft")
    await service.create(creator_id="writer-a", content="Second saved draft")
    await service.create(creator_id="writer-b", content="Another writer draft")

    page, total = await service.list_by_creator(
        creator_id="writer-a", page=2, size=1, sort_order="asc"
    )
    assert total == 2
    assert len(page) == 1
    assert page[0].creator_id == "writer-a"
