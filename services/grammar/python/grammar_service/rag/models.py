from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel, Field

JobStatus = Literal["queued", "extracting", "chunking", "indexing", "retrieving", "reranking", "extracting_rules", "completed", "failed", "cancelled"]

class RAGOptions(BaseModel):
    chunk_size: int = Field(default=900, ge=250, le=3000)
    chunk_overlap: int = Field(default=120, ge=0, le=500)
    top_k: int = Field(default=12, ge=1, le=50)
    rerank_top_n: int = Field(default=6, ge=1, le=20)
    use_reranking: bool = True
    retrieval_mode: Literal["hybrid", "keyword"] = "hybrid"
    language: str = "auto"

class ExtractedRule(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    description: str = Field(min_length=10, max_length=3000)
    level: Literal["beginner", "medium", "advanced", "pro"] = "medium"
    confidence: float = Field(ge=0, le=1)
    evidence: str
    source_pages: list[int] = []

class RAGJob(BaseModel):
    id: str
    filename: str
    content_type: str
    status: JobStatus = "queued"
    progress: int = 0
    current_step: str = "Waiting to start"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    error: str | None = None
    options: RAGOptions = Field(default_factory=RAGOptions)
    rules: list[ExtractedRule] = []
    warnings: list[str] = []
    cancelled: bool = False
