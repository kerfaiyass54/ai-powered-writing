from datetime import datetime, timezone
from uuid import uuid4
from text_service.domain.entities.draft import DraftEntity
from text_service.domain.repositories.draft_repository import DraftRepository

class DraftService:
    def __init__(self, repository: DraftRepository) -> None:
        self.repository = repository

    async def create(self, *, creator_id: str, content: str) -> DraftEntity:
        draft = DraftEntity(id=str(uuid4()), creatorId=creator_id.strip(),
                            content=content, date=datetime.now(timezone.utc))
        return await self.repository.create(draft)

    async def list_by_creator(self, *, creator_id: str, page: int, size: int,
                              sort_order: str) -> tuple[list[DraftEntity], int]:
        return await self.repository.list_by_creator(
            creator_id=creator_id, page=page, size=size, sort_order=sort_order
        )
