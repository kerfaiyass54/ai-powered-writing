from typing import Protocol

from text_service.domain.entities.conversation import ConversationEntity


class ConversationRepository(Protocol):
    async def index(self, conversation: ConversationEntity) -> ConversationEntity: ...
    async def search(
        self, *, text_id: str, query: str, creator_id: str | None,
        start: str | None, end: str | None, page: int, size: int,
        sort_by: str, sort_order: str,
    ) -> tuple[list[ConversationEntity], int]: ...
