# Grammar Rules Service

Independent FastAPI + MongoDB service for grammar-rule management.

A rule contains `id`, `title`, `description`, and `level` (`beginner`, `medium`,
`advanced`, or `pro`). The service uses domain, application, API, and persistence layers.

## Run locally

```bash
pip install -r requirements.txt
MONGODB_URL=mongodb://localhost:27017 uvicorn grammar_service.main:app --reload --port 8004
```

Set `CORS_ORIGINS` to a comma-separated origin allow-list. The default is
`http://localhost:4200`.

## API

- `POST /api/v1/grammar-rules` — create
- `GET /api/v1/grammar-rules?page=1&size=20&level=beginner&q=verb&sortBy=title&sortOrder=asc` — paginated list, filters and sorting
- `GET /api/v1/grammar-rules/{id}` — retrieve
- `PUT /api/v1/grammar-rules/{id}` — update
- `DELETE /api/v1/grammar-rules/{id}` — delete

List responses include `items`, `page`, `size`, `total`, and `pages`.

## Grammar RAG document workflow

The RAG workflow is deliberately split into modules under `grammar_service/rag/`:

1. `extraction.py`: validates and extracts text from TXT, Markdown, PDF, DOCX, PPTX, HTML and CSV.
2. `chunking.py`: creates overlapping chunks while preserving paragraph boundaries.
3. `retrieval.py`: BM25-style lexical retrieval plus a reranking pass using term coverage and rule/definition signals.
4. `rule_extraction.py`: proposes candidate rules with confidence and source evidence. Candidates are suggestions, not automatically published rules.
5. `pipeline.py`: orchestrates the stages; `models.py` contains options, job states and candidate schemas.
6. `application/services/rag_job_service.py`: persists job state in MongoDB.
7. `api/v1/endpoints/rag.py`: upload, status polling and cancellation endpoints.

Upload: `POST /api/v1/grammar-rag/jobs` (multipart field `file`, optional JSON `options`).
Poll: `GET /api/v1/grammar-rag/jobs/{job_id}`.
Cancel: `POST /api/v1/grammar-rag/jobs/{job_id}/cancel`.

The upload limit is 20 MB. The UI can review candidates and explicitly add approved items through the existing grammar-rule create endpoint. No authentication is introduced in this iteration.

Retrieval is local and deterministic (BM25-style lexical ranking and a second-stage heuristic reranker); this avoids requiring external model credentials. The pipeline is structured so a vector/embedding retriever and model-based reranker can be plugged in later. Scanned PDFs currently produce a warning because OCR is not included.
