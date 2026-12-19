from typing import Protocol

from text_service.domain.entities.conversation import ConversationEntity


class ConversationRepository(Protocol):
    async def index(self, conversation: ConversationEntity) -> ConversationEntity: ...
    async def search(
        self, *, text_id: str, query: str, creator_id: str | None,
        start: str | None, end: str | None, skip: int, limit: int,
    ) -> tuple[list[ConversationEntity], int]: ...
