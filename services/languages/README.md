# Languages Service

The Languages domain consists of two cooperating applications:

1. **Java catalogue API** — Spring Boot service for language CRUD and the canonical language catalogue.
2. **Python intelligence API** — FastAPI sidecar for language document indexing/retrieval, terminology workflows, translation history and AI-assisted proofreading.

## Java catalogue API

- Java 21, Gradle, Spring Boot 4.0.1.
- Spring Web, Spring Data Elasticsearch, Spring Data Redis, Spring Cache and Actuator.
- Elasticsearch stores language catalogue documents; Redis supports caching.
- Default port: 8081; Compose service: `languages-java`.

Language records contain `id`, `code`, `name` and `country`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/languages` | List languages |
| GET | `/api/languages/{id}` | Retrieve a language |
| GET | `/api/languages/search?name=...` | Search by name |
| POST | `/api/languages` | Create |
| PUT | `/api/languages/{id}` | Update |
| DELETE | `/api/languages/{id}` | Delete |

Run from this directory with `gradle bootRun`; tests use `gradle test`. Configuration is in `src/main/resources/application.yml`: `SERVER_PORT` (8081), `ELASTICSEARCH_URIS` (localhost:9200), and Redis host/port/password settings.

## Python intelligence API

The Python sidecar runs on port 8000 and uses Elasticsearch indexes for language document chunks, terminology and translation history. It can call the Java API and an OpenAI-compatible provider. See [python/README.md](python/README.md) for its API, configuration, local setup and troubleshooting.

## Docker and service discovery

The root Compose stack builds the Java service from this directory and the Python service from `python/`. Inside Compose, Java connects to `http://elasticsearch:9200`; Python connects to `http://elasticsearch:9200` and calls `http://languages-java:8081/api`.

## Security notes

The catalogue guide describes the current CRUD implementation; add administrator authorization before exposing catalogue write operations publicly. Keep model API keys on the server side. Protect Elasticsearch and Redis with authenticated TLS outside the local development stack.

## Related guides

- [Python language intelligence API](python/README.md)
- [Grammar Service](../grammar/README.md)
- [Architecture](../../docs/architecture.md)
- [Local infrastructure](../../README-LOCAL-STACK.md)
