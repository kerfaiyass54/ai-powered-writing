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
| GET | `/api/v1/texts` | List; optional `creatorId`, `skip`, `limit` |
| GET | `/api/v1/texts/search?q=...` | Search title, description and content |
| GET | `/api/v1/texts/{id}` | Retrieve |
| PATCH | `/api/v1/texts/{id}` | Partial update |
| DELETE | `/api/v1/texts/{id}` | Delete |
| POST | `/api/v1/conversations` | Index a conversation for an existing text |
| GET | `/api/v1/conversations/search?textId=...&q=...` | Search conversation history by text and optional date range |

Text records expose `id`, `title`, `description`, `content`, `creatorId` and `date`.
MongoDB maintains creator/date and text-search indexes. Elasticsearch maps conversation
identifiers and dates separately from full-text content.
