# Text Service

The Text service is implemented in [python/](python/README.md) as a FastAPI application. It owns text CRUD, drafts, sentiments, predictions, mistakes, emotion-analysis workflows and Elasticsearch-backed conversation search.

## Responsibilities and data

- MongoDB is the source of truth for texts, drafts, sentiments, predictions, mistakes and emotion-analysis records.
- Elasticsearch stores searchable conversation documents and metadata.
- Kafka producer publishes asynchronous correction requests; Grammar Service owns the consumer and correction-result index.
- Emotion model datasets and artifacts are stored under the configured `EMOTION_DATA_DIR` (the Compose volume is mounted at `/data/emotion`).

## Runtime

| Property | Value |
|---|---|
| Stack | Python, FastAPI, Pydantic, Uvicorn |
| Compose service | `text-service` |
| Container/local port | 8003 |
| Local API docs | http://localhost:8003/docs |
| Health checks | `/health/live`, `/health/ready` |
| Source of truth | MongoDB database `ai_writing` |

## Run

```bash
cd services/text/python
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
MONGODB_URL=mongodb://localhost:27017 \
ELASTICSEARCH_URL=http://localhost:9200 \
KAFKA_BOOTSTRAP_SERVERS=localhost:9092 \
uvicorn text_service.main:app --reload --port 8003
```

## Configuration and API

The Python guide documents all service settings, API endpoints, collection/index ownership, CSV preview, sentiment RAG, emotion model lifecycle, Kafka publishing and troubleshooting.

See [Text Service — FastAPI implementation](python/README.md) for the complete developer guide.

## Integrations

- Grammar Service consumes `text.correction.request` messages and stores correction results in Elasticsearch.
- Language Service can provide language-specific proofreading findings when a language ID is supplied and the Grammar Service has `LANGUAGE_PROOFREAD_URL` configured.
- The gateway is the intended browser-facing API entry point.

## Related guides

- [Grammar Service](../grammar/README.md)
- [Languages Service](../languages/README.md)
- [Architecture](../../docs/architecture.md)
- [Local infrastructure](../../README-LOCAL-STACK.md)
