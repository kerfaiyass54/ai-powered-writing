import hmac
import json
import secrets
from datetime import datetime, timezone
from uuid import uuid4

from aiokafka import AIOKafkaProducer
from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from pymongo import ReturnDocument

from .config import settings
from .models import FeedbackRequest, ModerationRequest, PolicyCreate, PolicyUpdate

router = APIRouter()

async def require_admin(x_guardrails_admin_token: str = Header(default="")) -> None:
    if not settings.admin_token or not hmac.compare_digest(x_guardrails_admin_token, settings.admin_token):
        raise HTTPException(status_code=403, detail="Administrator access required")

@router.post("/policies", status_code=201, dependencies=[Depends(require_admin)])
async def create_policy(payload: PolicyCreate, request: Request):
    doc = payload.model_dump()
    doc.update(created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc))
    result = await request.app.state.db.guardrail_policies.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return doc

@router.get("/policies", dependencies=[Depends(require_admin)])
async def list_policies(request: Request, category: str | None = None, enabled: bool | None = None):
    query = {}
    if category:
        query["category"] = category
    if enabled is not None:
        query["enabled"] = enabled
    docs = await request.app.state.db.guardrail_policies.find(query).sort("created_at", -1).to_list(length=500)
    for doc in docs:
        doc["_id"] = str(doc["_id"])
    return docs

@router.get("/policies/{policy_id}", dependencies=[Depends(require_admin)])
async def get_policy(policy_id: str, request: Request):
    from bson import ObjectId
    if not ObjectId.is_valid(policy_id):
        raise HTTPException(404, "Policy not found")
    doc = await request.app.state.db.guardrail_policies.find_one({"_id": ObjectId(policy_id)})
    if not doc:
        raise HTTPException(404, "Policy not found")
    doc["_id"] = str(doc["_id"])
    return doc

@router.patch("/policies/{policy_id}", dependencies=[Depends(require_admin)])
async def update_policy(policy_id: str, payload: PolicyUpdate, request: Request):
    from bson import ObjectId
    if not ObjectId.is_valid(policy_id):
        raise HTTPException(404, "Policy not found")
    changes = payload.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(400, "No changes supplied")
    changes["updated_at"] = datetime.now(timezone.utc)
    doc = await request.app.state.db.guardrail_policies.find_one_and_update(
        {"_id": ObjectId(policy_id)}, {"$set": changes},
        return_document=ReturnDocument.AFTER,
    )
    if not doc:
        raise HTTPException(404, "Policy not found")
    doc["_id"] = str(doc["_id"])
    return doc

@router.delete("/policies/{policy_id}", status_code=204, dependencies=[Depends(require_admin)])
async def delete_policy(policy_id: str, request: Request):
    from bson import ObjectId
    if not ObjectId.is_valid(policy_id):
        raise HTTPException(404, "Policy not found")
    result = await request.app.state.db.guardrail_policies.delete_one({"_id": ObjectId(policy_id)})
    if not result.deleted_count:
        raise HTTPException(404, "Policy not found")

@router.post("/moderation/requests", status_code=202)
async def submit_for_moderation(payload: ModerationRequest, request: Request):
    request_id = str(uuid4())
    event = {
        "request_id": request_id, "text": payload.text,
        "conversation_id": payload.conversation_id, "user_id": payload.user_id,
        "metadata": payload.metadata, "submitted_at": datetime.now(timezone.utc).isoformat(),
    }
    producer: AIOKafkaProducer = request.app.state.kafka_producer
    await producer.send_and_wait(
        settings.kafka_request_topic, event, key=request_id.encode()
    )
    return {"request_id": request_id, "status": "queued", "decision_topic": settings.kafka_decision_topic}

@router.get("/moderation/requests/{request_id}")
async def get_moderation_result(request_id: str, request: Request):
    doc = await request.app.state.db.guardrail_events.find_one({"request_id": request_id})
    if not doc:
        return {"request_id": request_id, "status": "pending"}
    doc["_id"] = str(doc["_id"])
    return doc

@router.post("/feedback", status_code=202, dependencies=[Depends(require_admin)])
async def submit_feedback(payload: FeedbackRequest, request: Request):
    event = await request.app.state.db.guardrail_events.find_one({"request_id": payload.request_id})
    if not event:
        raise HTTPException(404, "Moderation event not found")
    await request.app.state.db.guardrail_feedback.update_one(
        {"request_id": payload.request_id},
        {"$set": {
            "correct": payload.correct,
            "corrected_categories": [c.value for c in payload.corrected_categories],
            "note": payload.note,
            "reviewed_at": datetime.now(timezone.utc),
        }},
        upsert=True,
    )
    return {"status": "feedback_saved", "request_id": payload.request_id}
