import asyncio
import json
import logging
from datetime import datetime, timezone
from uuid import uuid4

from aiokafka import AIOKafkaConsumer, AIOKafkaProducer

from .classifier import ModerationEngine
from .config import settings

logger = logging.getLogger(__name__)

async def run_worker(db, stop: asyncio.Event) -> None:
    consumer = AIOKafkaConsumer(
        settings.kafka_request_topic,
        bootstrap_servers=settings.kafka_bootstrap_servers,
        group_id=settings.kafka_group_id,
        enable_auto_commit=False,
        auto_offset_reset="earliest",
    )
    producer = AIOKafkaProducer(
        bootstrap_servers=settings.kafka_bootstrap_servers,
        value_serializer=lambda value: json.dumps(value, default=str).encode(),
    )
    engine = ModerationEngine()
    await consumer.start()
    await producer.start()
    try:
        while not stop.is_set():
            batches = await consumer.getmany(timeout_ms=1000, max_records=50)
            for _tp, messages in batches.items():
                for message in messages:
                    try:
                        event = json.loads(message.value.decode())
                        policies = await db.guardrail_policies.find({}).to_list(length=1000)
                        result = await engine.classify(event["text"], policies)
                        request_id = event["request_id"]
                        decision = {
                            "event_id": str(uuid4()),
                            "request_id": request_id,
                            "conversation_id": event.get("conversation_id"),
                            "user_id": event.get("user_id"),
                            "allowed": result["allowed"],
                            "decision": result["decision"],
                            "categories": result["categories"],
                            "findings": result["findings"],
                            "content_sha256": result["content_sha256"],
                            "created_at": datetime.now(timezone.utc).isoformat(),
                        }
                        # Store metadata and redacted content only. Never persist raw prompts.
                        await db.guardrail_events.update_one(
                            {"request_id": request_id},
                            {"$setOnInsert": {
                                **decision,
                                "redacted_text": result["redacted_text"] if settings.store_redacted_samples else None,
                            }},
                            upsert=True,
                        )
                        await producer.send_and_wait(settings.kafka_decision_topic, decision, key=request_id.encode())
                        await consumer.commit()
                    except Exception:
                        logger.exception("Could not process moderation event")
                        # Do not commit malformed messages; Kafka retry/DLQ policy can handle them.
                        raise
    finally:
        await consumer.stop()
        await producer.stop()
