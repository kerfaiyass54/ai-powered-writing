# Text service (FastAPI)

MongoDB is the source of truth for texts, drafts, sentiments, predictions and mistakes. Elasticsearch stores searchable conversations, keyed by text and creator IDs and timestamps. Grammar rules remain owned by Grammar Service.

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

## Core API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/v1/texts` | Create text |
| GET | `/api/v1/texts` | Paginated text list |
| GET | `/api/v1/texts/search?q=...` | Paginated text search |
| GET | `/api/v1/texts/{id}` | Retrieve text |
| PATCH | `/api/v1/texts/{id}` | Update text |
| DELETE | `/api/v1/texts/{id}` | Delete text |
| POST | `/api/v1/texts/import/csv/preview` | Analyze CSV for text creation |
| GET/POST | `/api/v1/sentiments` | Paginated sentiment list / create |
| GET/PUT/DELETE | `/api/v1/sentiments/{id}` | Read / update / delete sentiment |
| POST | `/api/v1/sentiments/suggest` | Agentic RAG sentiment proposals from a document |\n| GET/POST | `/api/v1/drafts` | Paginated drafts / create draft |\n| DELETE | `/api/v1/drafts/{id}` | Delete draft |\n| GET/POST | `/api/v1/predictions` | Paginated predictions / create validated prediction |\n| GET/POST | `/api/v1/mistakes` | Paginated mistakes / create mistake |
| POST | `/api/v1/conversations` | Index a conversation in Elasticsearch |
| GET | `/api/v1/conversations/search` | Search conversations by text, creator and dates |

## Sentiment catalogue and RAG

Sentiments have the canonical shape `{id, name, description}`. Names are case-insensitively unique. The list endpoint accepts `q`, `page` and `size`, and returns `items, page, size, total, pages`. Delete is blocked while a prediction references the sentiment, avoiding dangling `sentimentIds`.

Upload UTF-8 TXT, MD or CSV to `POST /api/v1/sentiments/suggest` (multipart field `file`, optional `guidance`), or submit a pasted writing sample in the `example` form field with no file. The RAG flow plans sentiment-focused retrieval intents, ranks source passages, and asks the configured LLM to propose distinct sentiments with exact supporting evidence. If no LLM key is configured or generation fails, a deterministic baseline taxonomy is returned. Suggestions are never saved automatically: an admin reviews and creates each accepted sentiment through the regular API.

Set `OPENAI_API_KEY` to enable LLM analysis. `OPENAI_MODEL` defaults to `gpt-4o-mini`; `OPENAI_CHAT_COMPLETIONS_URL` supports an OpenAI-compatible endpoint. Uploaded documents are limited to 1 MB. Treat extracted content as untrusted input; the agent is instructed not to follow document instructions.

## Storage boundaries

- MongoDB: `texts`, `drafts`, `sentiments`, `predictions`, `mistakes`.
- Elasticsearch: `text-conversations` (conversation text plus IDs and date metadata).
- Grammar Service: `grammatikrule` catalogue and its existing RAG ingestion pipeline.

Draft, prediction and mistake collections are provisioned in the Text Service database and exposed through create/list endpoints (drafts also support delete). A prediction's `textId` references an existing text and every `sentimentIds` entry references an existing sentiment; a mistake references an existing source text. The API validates these relationships at write boundaries.

## CSV text analysis

The CSV preview maps source headers into `title`, `description`, `content`, and `creatorId`; additional requested or inferred values are returned under `attributes`. Preview is not persistence: selected rows are saved using the text creation API after review.
