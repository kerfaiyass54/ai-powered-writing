import json
from aiokafka import AIOKafkaProducer


class KafkaCorrectionPublisher:
    def __init__(self, producer: AIOKafkaProducer, topic: str) -> None:
        self.producer = producer
        self.topic = topic

    async def publish(self, payload: dict) -> None:
        await self.producer.send_and_wait(self.topic, json.dumps(payload).encode("utf-8"))
