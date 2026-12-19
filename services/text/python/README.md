# Text service (FastAPI)

MongoDB is the source of truth for writing texts. Elasticsearch indexes conversation
history with exact text IDs, creator IDs and timestamps for scoped search. Role and
permission behavior is intentionally outside this service.

## Architecture

```text
text_service/
├── api/                 # HTTP routes and dependency wiring
├── application/         # Use cases and business rules
├── core/                # Typed configuration
├── domain/
│   ├── entities/        # Text and conversation entities
│   └── repositories/    # Persistence/search contracts
├── infrastructure/
│   ├── persistence/     # MongoDB implementation
│   └── search/          # Elasticsearch implementation
└── main.py              # FastAPI app and resource lifecycle
```

## Run

```bash
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
export MONGODB_URL=mongodb://localhost:27017
export ELASTICSEARCH_URL=http://localhost:9200
uvicorn text_service.main:app --reload --port 8003
```

OpenAPI docs: `http://localhost:8003/docs`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/v1/texts` | Create |
| POST | `/api/v1/texts/import/csv/preview` | Analyze CSV and preview extracted text records |
| GET | `/api/v1/texts` | Paginated list with filters and sorting |
| GET | `/api/v1/texts/search?q=...` | Paginated search title, description and content |
| GET | `/api/v1/texts/{id}` | Retrieve |
| PATCH | `/api/v1/texts/{id}` | Partial update |
| DELETE | `/api/v1/texts/{id}` | Delete |
| POST | `/api/v1/conversations` | Index a conversation for an existing text |
| GET | `/api/v1/conversations/search?textId=...&q=...` | Paginated conversation search by text, creator and date range |

### Intelligent CSV import

Upload a UTF-8 CSV as multipart form field `file` to
`POST /api/v1/texts/import/csv/preview`. Optionally provide a
`desiredAttributes` form field describing the attributes to extract. The agent
maps arbitrary column names to `title`, `description`, `content`, and
`creatorId`, and returns other requested or inferred values under each item's
`attributes` object. The endpoint only previews records; the caller reviews and
saves selected records through the regular text creation API.

Set `OPENAI_API_KEY` to enable semantic column mapping and attribute extraction.
`OPENAI_MODEL` defaults to `gpt-4o-mini`; `OPENAI_CHAT_COMPLETIONS_URL`
can point to an OpenAI-compatible endpoint. Without a key, deterministic header
matching and a longest-text-column fallback are used. CSV uploads are limited to
5 MB and 500 data rows.

### List query parameters

All collection/search endpoints use the same page contract:

- `page`: 1-based page number (default `1`, minimum `1`).
- `size`: page size (default `20`, maximum `100`).
- `sortBy`: field to sort on; text list supports `date`, `title`, `creatorId`;
  text search additionally supports `relevance`; conversation search supports
  `date` and `updatedAt`.
- `sortOrder`: `asc` or `desc` (default `desc`).
- Text list/search filters: `creatorId`, `dateFrom`, `dateTo`.
- Conversation search filters: `creatorId`, `start`, `end`, plus `textId`.

Example: `GET /api/v1/texts?page=2&size=10&sortBy=title&sortOrder=asc&creatorId=user-1`.

Every list/search response contains `items`, `page`, `size`, `total`, and `pages`.
An empty result has `items: []`, `total: 0`, and `pages: 0`.

Text records expose `id`, `title`, `description`, `content`, `creatorId` and `date`.
MongoDB maintains creator/date and text-search indexes. Elasticsearch maps conversation
identifiers and dates separately from full-text content.
