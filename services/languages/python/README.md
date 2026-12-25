# Language Intelligence API (Python)

FastAPI sidecar for language-aware document retrieval, terminology extraction, translation history and AI-assisted proofreading. The Java service in the parent directory owns the language catalogue; this Python API owns indexed language document chunks and translation records.

## Stack

- Python, FastAPI, Pydantic and Uvicorn.
- Elasticsearch 9 Python client for document chunks, terminology and translation history.
- HTTPX for calls to the Java language API and OpenAI-compatible chat-completions endpoints.
- Docker Compose service: `languages-python`, port 8000.

Install dependencies from `requirements.txt`: FastAPI, Uvicorn, Elasticsearch client, Pydantic and HTTPX.

## Run locally

Start Elasticsearch and the Languages Java API, then:

```bash
cd services/languages/python
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
export ELASTICSEARCH_URL=http://localhost:9200
export LANGUAGE_API_URL=http://localhost:8081/api
uvicorn app:app --reload --port 8000
```

PowerShell:

```powershell
$env:ELASTICSEARCH_URL = "http://localhost:9200"
$env:LANGUAGE_API_URL = "http://localhost:8081/api"
uvicorn app:app --reload --port 8000
```

Interactive API schema: `http://localhost:8000/docs`. Health endpoint: `GET /health`.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `ELASTICSEARCH_URL` | `http://localhost:9200` | Elasticsearch connection |
| `ELASTICSEARCH_INDEX` | `language-texts` | Default language document index |
| `LANGUAGE_DOCUMENT_INDEX` | `language-texts` | Document chunk index |
| `LANGUAGE_TERM_INDEX` | `language-terms` | Extracted terminology index |
| `TRANSLATION_HISTORY_INDEX` | `language-translations` | Translation history index |
| `LANGUAGE_API_URL` | `http://localhost:8081/api` | Java catalogue API base URL |
| `OPENAI_API_KEY` | empty | Enables model-backed proofreading |
| `LANGUAGE_AGENT_MODEL` | `gpt-4o-mini` | Chat model |
| `LANGUAGE_AGENT_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible API base URL |

Inside Compose, the Elasticsearch URL is `http://elasticsearch:9200` and the Java API URL is `http://languages-java:8081/api`. Keep provider keys server-side; never place them in Angular configuration.

## API surface

The application source defines these operations:

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Service and Elasticsearch health |
| POST | `/rag/documents` | Split and index a language document |
| GET | `/rag/documents/{document_id}` | Retrieve indexed document chunks |
| POST | `/translations` | Store a translation record |
| GET | `/translations?userId=...&limit=...&offset=...` | List a user's translation history |
| GET | `/translations/{record_id}?userId=...` | Retrieve a translation record |
| POST | `/proofread` | Model-backed proofreading for a language ID |

Document input includes `languageId`, `title`, and text; optional fields include an ID and source. Text is split into overlapping chunks and indexed with document and language metadata. Proofreading requires `OPENAI_API_KEY`; when no key is configured, the endpoint responds with HTTP 503 rather than silently pretending to proofread.

## Elasticsearch data

- `language-texts`: language document chunks, keyed by document ID and chunk position.
- `language-terms`: terminology index configured for the language workflow.
- `language-translations`: user-scoped translation history.

These are logical indexes, not MongoDB collections. Ensure Elasticsearch is reachable before starting the API.

## Testing and troubleshooting

```bash
python -m compileall -q .
```

The repository CI workflow compiles this Python directory. For runtime issues, verify Elasticsearch health first, then check `ELASTICSEARCH_URL`; for proofread failures, check the model key, model endpoint and provider response. A Java API connectivity issue should be checked against `LANGUAGE_API_URL`.

## Related guides

- [Languages Java API](../README.md)
- [Grammar service](../../grammar/README.md)
- [Architecture](../../../docs/architecture.md)
