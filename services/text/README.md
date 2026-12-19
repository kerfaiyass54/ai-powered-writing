# Text service

The implementation lives in [python/](python/README.md) and runs on FastAPI.
It owns text CRUD and Elasticsearch-backed conversation search. MongoDB stores
canonical text records; Elasticsearch stores searchable conversation documents.

The service is included in the repository's Docker Compose stack at
`http://localhost:8003`. API documentation is available at `/docs`.
