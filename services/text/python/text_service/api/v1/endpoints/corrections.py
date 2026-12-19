from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request, status

from text_service.api.dependencies import get_text_service
from text_service.application.services.text_service import TextNotFoundError, TextService

router = APIRouter()


@router.post("/{text_id}/corrections", status_code=status.HTTP_202_ACCEPTED)
async def request_corrections(
    text_id: str, request: Request,
    service: TextService = Depends(get_text_service),
) -> dict:
    try:
        text = await service.get(text_id)
    except TextNotFoundError:
        raise HTTPException(status_code=404, detail="Text not found") from None

    request_id = str(uuid4())
    await request.app.state.correction_publisher.publish({
        "request_id": request_id,
        "text_id": text.id,
        "creator_id": text.creator_id,
        "content": text.content,
    })
    return {"request_id": request_id, "text_id": text.id, "status": "queued"}
