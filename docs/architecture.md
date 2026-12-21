# AI-Powered Writing — architecture

This document describes the checked-in implementation: a browser UI, a Spring gateway, domain services, and purpose-specific data stores.

![AI-Powered Writing architecture](architecture.svg)

The diagram uses vendor logos from Simple Icons' public CDN. If external images are blocked, the labels and arrows remain readable.

## Runtime components

| Component | Technology | Responsibility | Main communication |
|---|---|---|---|
| Web client | Angular 21, TypeScript, RxJS | User/admin workspaces, editing, search, translation | HTTPS/JSON to gateway |
| API gateway | Spring Boot / Spring Cloud Gateway | JWT validation, routing, Redis-backed idempotency | HTTP to services; Redis |
| Users | Spring Boot, Spring Security, JPA, Flyway | Registration, login, profiles, roles, JWT issuance | PostgreSQL |
| Languages catalogue | Spring Boot, Spring Data Elasticsearch | Language and terminology CRUD | Elasticsearch; Redis cache |
| Language intelligence | Python, FastAPI | Language RAG, proofread, translation history, AI agent calls | Elasticsearch; Java language API; model API |
| Text | Python, FastAPI, Pydantic | Texts, drafts, mistakes, sentiments, predictions, emotion analysis, conversations | MongoDB; Elasticsearch; Kafka |
| Grammar | Python, FastAPI | Grammar rules, RAG jobs, correction consumer | MongoDB; Elasticsearch; Kafka; language proofread endpoint |
| Performance | Spring Boot | Performance event APIs | MongoDB (confirm service configuration) |
| PostgreSQL | PostgreSQL 18 | User accounts and roles | Users service |
| MongoDB | MongoDB 8 | Text-domain records, grammar rules/jobs, performance events | Text, grammar, performance services |
| Elasticsearch | Elasticsearch 9 | Language catalogue/terms, RAG chunks, translations, conversation/correction search | Language, text, grammar services |
| Redis | Redis 8 | Gateway idempotency and language cache | Gateway and languages |
| Kafka | Apache Kafka 4 | Asynchronous text-correction requests | Text producer → grammar consumer |
| Observability | Prometheus, Grafana, Logstash, Kibana | Metrics and log exploration | Prometheus scrapes; Logstash receives logs; Kibana queries Elasticsearch |

## Request and event flows

### Authenticated user request
1. Angular calls the gateway with JSON and a bearer JWT after login.
2. Gateway validates the JWT and forwards the request to the configured domain service.
3. Users reads/writes PostgreSQL; text and grammar use document/search stores.
4. The response returns through the gateway to Angular.

### Text correction (asynchronous)
1. Text service loads a text and publishes a text.correction.request event to Kafka.
2. Grammar service consumes the event and calls the language Python proofread endpoint when configured.
3. Grammar correction results are indexed in Elasticsearch; the text API returns a queued request identifier.
4. Kafka is the asynchronous boundary, not a synchronous HTTP hop.

### Language catalogue and RAG
- Angular → Gateway → Languages Java API → Elasticsearch for language/term CRUD.
- Language Python API stores and searches document chunks and translation records in Elasticsearch.
- Language Python may call the Java language API and an OpenAI-compatible model endpoint.

### Conversation search
- Text records are stored in MongoDB.
- Conversation documents are indexed and searched in Elasticsearch; the text API checks the referenced text before indexing/searching.

## Data ownership and relationships

Cross-store identifiers are logical references, not database-enforced foreign keys.

- PostgreSQL users: users.id is the canonical account identifier. Mongo/Elasticsearch records store its string representation as creatorId, idCreator, or idcreator.
- MongoDB texts: _id is referenced by mistakes.idtext, predictions.textId, emotion_analyses.textId, and Elasticsearch conversations.textId. Drafts are associated with their creator.
- MongoDB sentiments: _id values are referenced by predictions.sentimentIds.
- MongoDB grammar_rules: standalone rule catalogue; RAG jobs are tracked in grammar_rag_jobs.
- Elasticsearch languages: language _id values are referenced by language-terms.languageId, language-texts.languageId, and language-translations source/target language identifiers.
- Elasticsearch language-terms: each term belongs to one language.
- Elasticsearch language-texts: chunks belong to a logical document via documentId and to a language via languageId.
- Elasticsearch language-translations: each translation belongs to a user and has source/target language references.
- Kafka messages carry request_id, text_id, creator_id, and optional language_id.

## Important implementation notes

- Compose is a local-development topology. Elasticsearch security is disabled there; do not expose it to an untrusted network.
- Gateway configuration includes a performance service URL, but root Compose does not start a performance-service container.
- Keyboard and fine-tuning-guardrails scaffolding exist but are not active Compose services.
- Cross-database references cannot be protected by foreign keys. Services must validate referenced identifiers and account for dependents on deletion.
- Demo seeds are synthetic and deterministic. They are for local development only.

## Local development

See README-LOCAL-STACK.md for environment setup. Install scripts/requirements.txt, set DEMO_PASSWORD_BCRYPT_HASH to a precomputed BCrypt hash, then run python scripts/seed_demo_data.py.

The seeder is designed to insert at least 50 records per supported entity family. It never stores a plaintext password.