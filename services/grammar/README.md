# Grammar Service

The Grammar service is a Python 3 FastAPI application located in [python/](python/README.md). It owns the grammar-rule catalogue, document-to-rule RAG workflow, and the Kafka consumer that processes asynchronous text-correction requests.

## Components

| Component | Responsibility | Main dependencies |
|---|---|---|
| Grammar rules API | CRUD, pagination, filtering and sorting | MongoDB |
| Grammar RAG | Extract, chunk, retrieve and propose evidence-backed rules from uploaded documents | MongoDB job state; local lexical retrieval |
| Correction consumer | Consume correction requests and generate correction results | Kafka, Elasticsearch, optional language proofreader and model API |

The service is deployed by the root Compose stack as `grammar-service` on port 8004.

## Start here

Read [Python service guide](python/README.md) for the full API, environment variables, installation, testing, Docker details, RAG workflow and Kafka integration.

Quick local start:

```bash
cd services/grammar/python
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
MONGODB_URL=mongodb://localhost:27017 uvicorn grammar_service.main:app --reload --port 8004
```

OpenAPI: `http://localhost:8004/docs`; health: `http://localhost:8004/health`.

## Data ownership

- MongoDB database: `ai_writing`.
- Grammar rules collection: `grammar_rules`.
- RAG job collection: `grammar_rag_jobs`.
- Correction results: Elasticsearch index `text-corrections`.
- Correction requests: Kafka topic `text.correction.request`, consumer group `grammar-correction-service`.

Text Service publishes correction requests; Grammar Service consumes and stores results. Grammar rules and RAG job state are owned here.

## Related guides

- [Text service](../text/README.md)
- [Languages service](../languages/README.md)
- [Architecture and data ownership](../../docs/architecture.md)
- [Local infrastructure](../../README-LOCAL-STACK.md)
