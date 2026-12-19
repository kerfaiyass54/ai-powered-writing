from datetime import datetime, timezone
from uuid import uuid4
from pymongo.asynchronous.collection import AsyncCollection
from grammar_service.rag.models import RAGJob, RAGOptions

class RAGJobService:
    def __init__(self, collection: AsyncCollection):
        self.collection = collection
    async def ensure_indexes(self):
        await self.collection.create_index("created_at")
        await self.collection.create_index("status")
    async def create(self, filename: str, content_type: str, options: RAGOptions) -> RAGJob:
        job = RAGJob(id=str(uuid4()), filename=filename, content_type=content_type, options=options)
        doc = job.model_dump()
        doc["_id"] = doc.pop("id")
        await self.collection.insert_one(doc)
        return job
    async def get(self, job_id: str) -> RAGJob | None:
        doc = await self.collection.find_one({"_id": job_id})
        if not doc: return None
        doc["id"] = str(doc.pop("_id"))
        return RAGJob.model_validate(doc)
    async def update(self, job_id: str, **fields):
        fields["updated_at"] = datetime.now(timezone.utc)
        await self.collection.update_one({"_id": job_id}, {"$set": fields})
    async def cancel(self, job_id: str) -> bool:
        job = await self.get(job_id)
        if not job or job.status in {"completed", "failed", "cancelled"}: return False
        await self.update(job_id, cancelled=True, status="cancelled", current_step="Cancellation requested", progress=job.progress)
        return True
