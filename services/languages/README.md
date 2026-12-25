# Languages service

Java 21 / Spring Boot REST API backed by Elasticsearch, with a Python FastAPI
sidecar for language-text document indexing and retrieval. The Java service listens
on 8081; Python listens on 8000. Both use the shared Elasticsearch endpoint via
`ELASTICSEARCH_URIS` / `ELASTICSEARCH_URL`.

## Language management

The Java API exposes language CRUD at `/api/languages`. A language has:
`id`, `code`, `name`, and `country`.

- `GET /api/languages` — list languages
- `GET /api/languages/{id}` — get one language
- `GET /api/languages/search?name=...` — search by name
- `POST /api/languages` — create (id may be omitted)
- `PUT /api/languages/{id}` — update
- `DELETE /api/languages/{id}` — delete

Create/update require non-empty code, name and country. Add role-based
administrator authentication before exposing write operations outside a trusted
development environment.

Run the Java app with `gradle bootRun` from this directory. Run the Python API
from `python/` with `uvicorn app:app --reload` after installing requirements.
