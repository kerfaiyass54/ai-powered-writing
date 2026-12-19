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
