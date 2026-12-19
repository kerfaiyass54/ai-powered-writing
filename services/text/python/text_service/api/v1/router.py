from fastapi import APIRouter

from text_service.api.v1.endpoints.conversations import router as conversations_router
from text_service.api.v1.endpoints.corrections import router as corrections_router
from text_service.api.v1.endpoints.texts import router as texts_router

api_router = APIRouter()
api_router.include_router(texts_router, prefix="/texts", tags=["texts"])
api_router.include_router(corrections_router, prefix="/texts", tags=["corrections"])
api_router.include_router(conversations_router, prefix="/conversations", tags=["conversations"])
