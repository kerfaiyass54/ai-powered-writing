import asyncio
from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status
from pydantic import ValidationError
from grammar_service.application.services.rag_job_service import RAGJobService
from grammar_service.rag.models import RAGOptions
from grammar_service.rag.pipeline import process_document

router = APIRouter()
MAX_FILE_BYTES = 20 * 1024 * 1024
ALLOWED = {".txt", ".md", ".pdf", ".docx", ".pptx", ".html", ".htm", ".csv"}
_tasks: dict[str, asyncio.Task] = {}

def jobs() -> RAGJobService:
    from grammar_service.main import rag_jobs
    return rag_jobs

async def run_job(job_id: str, filename: str, data: bytes, options: RAGOptions):
    service = jobs()
    async def progress(status_value, percent, step):
        job = await service.get(job_id)
        if job and job.cancelled: raise asyncio.CancelledError()
        await service.update(job_id, status=status_value, progress=percent, current_step=step)
    loop = asyncio.get_running_loop()
    try:
        await service.update(job_id, status="extracting", progress=10, current_step="Extracting text and metadata")
        rules, warnings, chunk_count = await asyncio.to_thread(process_document, filename, data, options,
            lambda s, p, m: asyncio.run_coroutine_threadsafe(progress(s, p, m), loop).result())
        job = await service.get(job_id)
        if job and job.cancelled: raise asyncio.CancelledError()
        await service.update(job_id, status="completed", progress=100, current_step=f"Completed · {chunk_count} chunks analysed",
            rules=[rule.model_dump() for rule in rules], warnings=warnings)
    except asyncio.CancelledError:
        await service.update(job_id, status="cancelled", current_step="Processing cancelled")
    except Exception as exc:
        await service.update(job_id, status="failed", error=str(exc)[:500], current_step="Processing failed")
    finally:
        _tasks.pop(job_id, None)

@router.post("/jobs", status_code=status.HTTP_202_ACCEPTED)
async def create_job(file: UploadFile = File(...), options: str = Form("{}")):
    from pathlib import Path
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED: raise HTTPException(415, f"Unsupported file type. Allowed: {', '.join(sorted(ALLOWED))}")
    try: config = RAGOptions.model_validate_json(options)
    except ValidationError as exc: raise HTTPException(422, detail=exc.errors()) from exc
    data = await file.read(MAX_FILE_BYTES + 1)
    if len(data) > MAX_FILE_BYTES: raise HTTPException(413, "File exceeds the 20 MB limit.")
    if not data: raise HTTPException(400, "The uploaded file is empty.")
    job = await jobs().create(file.filename or "document", file.content_type or "application/octet-stream", config)
    _tasks[job.id] = asyncio.create_task(run_job(job.id, job.filename, data, config))
    return job

@router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    job = await jobs().get(job_id)
    if not job: raise HTTPException(404, "RAG job not found")
    return job

@router.post("/jobs/{job_id}/cancel")
async def cancel_job(job_id: str):
    if not await jobs().cancel(job_id): raise HTTPException(409, "Job cannot be cancelled because it is missing or already finished.")
    task = _tasks.get(job_id)
    if task: task.cancel()
    return {"id": job_id, "status": "cancelled"}
