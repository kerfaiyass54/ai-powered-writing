from typing import Protocol
from text_service.domain.entities.draft import DraftEntity

class DraftRepository(Protocol):
    async def create(self, draft: DraftEntity) -> DraftEntity: ...
    async def list_by_creator(self, *, creator_id: str, page: int, size: int,
                              sort_order: str) -> tuple[list[DraftEntity], int]: ...
