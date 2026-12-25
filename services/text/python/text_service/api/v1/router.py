from fastapi import APIRouter

from text_service.api.v1.endpoints.conversations import router as conversations_router
from text_service.api.v1.endpoints.emotion_analysis import router as emotion_analysis_router
from text_service.api.v1.endpoints.corrections import router as corrections_router
from text_service.api.v1.endpoints.csv_import import router as csv_import_router
from text_service.api.v1.endpoints.sentiments import router as sentiments_router
from text_service.api.v1.endpoints.records import router as records_router
from text_service.api.v1.endpoints.texts import router as texts_router
from text_service.application.services.emotion_models import router as emotion_models_router

api_router = APIRouter()
api_router.include_router(texts_router, prefix="/texts", tags=["texts"])
api_router.include_router(csv_import_router, prefix="/texts", tags=["texts"])
api_router.include_router(corrections_router, prefix="/texts", tags=["corrections"])
api_router.include_router(emotion_analysis_router, prefix="/texts", tags=["emotion-analysis"])
api_router.include_router(emotion_models_router, prefix="/emotion-models", tags=["emotion-models"])
api_router.include_router(sentiments_router, prefix="/sentiments", tags=["sentiments"])
api_router.include_router(records_router, tags=["drafts", "predictions", "mistakes"])
api_router.include_router(conversations_router, prefix="/conversations", tags=["conversations"])
