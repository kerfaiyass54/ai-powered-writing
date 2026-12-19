# Languages service

Java 21 / Spring Boot REST API backed by Elasticsearch, with a Python FastAPI
sidecar for language-text document indexing and retrieval. The Java service listens
on 8081; Python listens on 8000. Both use the shared Elasticsearch endpoint via
`ELASTICSEARCH_URIS` / `ELASTICSEARCH_URL`.

Run the Java app with `gradle bootRun` from this directory. Run the Python API
from `python/` with `uvicorn app:app --reload` after installing requirements.
For production, add authentication, request quotas, index lifecycle policies and
network access controls before exposing either API.
