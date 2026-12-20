"""Kafka correction-request consumer and Elasticsearch result persistence."""
import asyncio
import json
import logging
import os
from datetime import datetime, timezone

from aiokafka import AIOKafkaConsumer
from aiokafka.structs import OffsetAndMetadata, TopicPartition
from elasticsearch import AsyncElasticsearch
import httpx

from grammar_service.corrections.agent import GrammarCorrectionAgent

logger = logging.getLogger(__name__)


async def consume_correction_requests(stop: asyncio.Event) -> None:
    bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")
    topic = os.getenv("KAFKA_CORRECTION_REQUEST_TOPIC", "text.correction.request")
    index = os.getenv("ELASTICSEARCH_CORRECTIONS_INDEX", "text-corrections")
    consumer = AIOKafkaConsumer(
        topic, bootstrap_servers=bootstrap, group_id="grammar-correction-service",
        enable_auto_commit=False, value_deserializer=lambda value: json.loads(value.decode("utf-8")),
        auto_offset_reset="earliest",
    )
    es = AsyncElasticsearch(os.getenv("ELASTICSEARCH_URL", "http://elasticsearch:9200"))
    agent = GrammarCorrectionAgent()
    started = False
    try:
        while not stop.is_set():
            try:
                await consumer.start()
                started = True
                break
            except Exception:
                logger.exception("Kafka is not ready; retrying correction consumer startup")
                await asyncio.sleep(3)
        if stop.is_set():
            return

        while not stop.is_set():
            batches = await consumer.getmany(timeout_ms=1000, max_records=20)
            for _, messages in batches.items():
                for message in messages:
                    try:
                        request = message.value
                        mistakes = await agent.correct(request["content"])
                        language_mistakes = []
                        language_id = request.get("language_id")
                        proofread_url = os.getenv("LANGUAGE_PROOFREAD_URL", "")
                        if language_id and proofread_url:
                            try:
                                async with httpx.AsyncClient(timeout=60) as session:
                                    proofread_response = await session.post(
                                        proofread_url,
                                        json={"text": request["content"], "languageId": language_id},
                                    )
                                    proofread_response.raise_for_status()
                                    proofread_payload = proofread_response.json()
                                    language_mistakes = proofread_payload.get("mistakes", [])
                                    if not isinstance(language_mistakes, list):
                                        language_mistakes = []
                            except Exception:
                                logger.exception("Language proofreading failed; keeping grammar result")
                        combined_mistakes = mistakes + [
                            {**item, "source": "language-agent"} for item in language_mistakes
                            if isinstance(item, dict)
                        ]
                        result = {
                            "language_id": language_id,
                            "language_mistakes": language_mistakes,
                            "language_mistake_count": len(language_mistakes),
                            "all_mistakes": combined_mistakes,
                            "all_mistake_count": len(combined_mistakes),
                            "request_id": request["request_id"],
                            "text_id": request["text_id"],
                            "creator_id": request["creator_id"],
                            "mistakes": mistakes,
                            "mistake_count": len(mistakes),
                            "status": "completed",
                            "processed_at": datetime.now(timezone.utc).isoformat(),
                        }
                        await es.index(index=index, id=request["request_id"], document=result, refresh="wait_for")
                        # Commit only this successfully persisted record, not later prefetched records.
                        partition = TopicPartition(message.topic, message.partition)
                        await consumer.commit({partition: OffsetAndMetadata(message.offset + 1, "")})
                    except Exception:
                        logger.exception("Failed to process grammar correction request; Kafka will redeliver it")
                        await asyncio.sleep(2)
                        break
    finally:
        if started:
            await consumer.stop()
        await es.close()
