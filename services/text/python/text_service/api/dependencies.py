from fastapi import Request

from text_service.application.services.text_service import TextService
from text_service.domain.repositories.conversation_repository import ConversationRepository
from text_service.domain.repositories.text_repository import TextRepository


def get_text_service(request: Request) -> TextService:
    repository: TextRepository = request.app.state.text_repository
    return TextService(repository)


def get_conversation_repository(request: Request) -> ConversationRepository:
    return request.app.state.conversation_repository


from text_service.application.services.draft_service import DraftService
from text_service.domain.repositories.draft_repository import DraftRepository


def get_draft_service(request: Request) -> DraftService:
    repository: DraftRepository = request.app.state.draft_repository
    return DraftService(repository)
