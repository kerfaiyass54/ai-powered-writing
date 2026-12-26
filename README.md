# AI-Powered Writing — Intelligent Writing & Language Platform

[![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Python](https://img.shields.io/badge/Python-FastAPI-3776AB?logo=python&logoColor=white)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

[![My Skills](https://skillicons.dev/icons?i=angular,ts,java,spring,python,fastapi,postgres,mongodb,elasticsearch,redis,kafka,docker,git,github)](https://skillicons.dev)

A full-stack writing and language platform built around an Angular web client, a Spring Cloud API gateway, Java domain services and Python/FastAPI intelligence services. It brings together text and draft management, grammar correction, language-aware proofreading, sentiment suggestions, emotion analysis, translation-oriented language workflows and searchable conversations.

The repository also includes the local data and observability infrastructure needed to run the services together. AI-assisted operations can use an OpenAI-compatible model endpoint; some workflows provide deterministic fallback behavior when a model key is not configured.

---

## ✨ Features

### Writing Workspace
- **Texts:** create, retrieve, update, delete, list and search writing records.
- **Drafts:** create and list drafts, with delete support.
- **CSV import preview:** inspect and map CSV content before creating text records.
- **Sentiments:** manage a sentiment catalogue and use RAG-assisted suggestions based on uploaded writing samples.
- **Predictions and mistakes:** store validated prediction and mistake records linked to source texts.
- **Conversation search:** search indexed conversations using text, creator and date filters.

### Language & Grammar Intelligence
- **Language catalogue:** manage languages and search the catalogue.
- **Language documents:** index and retrieve language-specific document chunks.
- **Proofreading and translation workflows:** language intelligence service endpoints support language-aware operations and model-backed agent calls.
- **Grammar rules:** manage rules by level, with pagination, filtering and sorting.
- **Grammar RAG:** upload source documents, extract candidate rules with evidence, and review candidates before saving.
- **Asynchronous text correction:** text-service publishes correction requests to Kafka; grammar-service processes them and stores results in Elasticsearch.
- **Emotion analysis:** run GoEmotions multi-label inference on original or approved corrected text.
- **Emotion model lifecycle:** import dataset, create training jobs, inspect models, activate a model and evaluate it.

### Identity & Administration
- Registration and login through the Users service.
- Stateless JWT bearer authentication and BCrypt password hashing.
- USER and ADMIN roles with role-aware user management.
- Gateway-level JWT validation and routing.
- Redis-backed gateway idempotency support.

### Content Safety & Guardrails
- Administrator-managed moderation policies with CRUD operations and category, severity, enablement and action controls.
- Kafka-backed moderation requests and decisions, correlated by request ID.
- Python checks for common private-data formats and evaluates administrator-defined policies.
- Privacy-minimized audit events, redacted samples and administrator feedback for model evaluation.
- Separate ALLOW, BLOCK and REVIEW outcomes; the chat orchestrator must generate an answer only after an ALLOW decision.

### Observability
- Prometheus metrics collection.
- Grafana dashboards and monitoring.
- Logstash log ingestion and Kibana exploration.

---

## 🏗️ Architecture

The platform is split into independently deployable services. The Angular client communicates with the Spring Cloud Gateway, which routes requests to the appropriate domain service.

```mermaid
flowchart TD
  User[User / Administrator] --> UI[Angular 21 Web Client]
  UI --> Gateway[Spring Cloud API Gateway]
  Gateway --> Users[Users Service]
  Gateway --> Languages[Languages Java API]
  Gateway --> Text[Text FastAPI Service]
  Gateway --> Grammar[Grammar FastAPI Service]
  Gateway --> Performance[Performance Service]
  Languages --> LangPython[Language Intelligence API]
  Text --> Mongo[(MongoDB)]
  Text --> ES[(Elasticsearch)]
  Text --> Kafka[(Kafka)]
  Grammar --> Kafka
  Grammar --> Mongo
  Grammar --> ES
  Users --> PostgreSQL[(PostgreSQL)]
  Languages --> ES
  Gateway --> Redis[(Redis)]
  Performance --> Mongo
  Text -. optional model API .-> LLM[OpenAI-compatible Model API]
  LangPython -. optional model API .-> LLM
  Grammar -. optional model API .-> LLM
  Prometheus[Prometheus] --> Grafana[Grafana]
  Logstash[Logstash] --> ES
  Kibana[Kibana] --> ES
```

### Main request flows

1. **Authenticated requests:** Angular sends JSON and a bearer JWT to the gateway. The gateway validates the token and forwards the request to a configured service.
2. **Text correction:** Text Service publishes a correction request to Kafka and returns a request identifier. Grammar Service consumes the event, processes the text and indexes the result in Elasticsearch.
3. **Language intelligence:** the Python language API can call the Java language catalogue API and a configured model endpoint.
4. **Conversation search:** text records are stored in MongoDB while searchable conversation documents are indexed in Elasticsearch.
5. **Grammar RAG:** uploaded documents are extracted, chunked and retrieved; candidate rules include supporting evidence and require explicit review before being saved.

For the component-level view and data ownership details, see [docs/architecture.md](docs/architecture.md).

## 📚 Developer Documentation

The service guides document implementation details, technology stacks, environment variables, local run commands, Docker behavior, APIs, data ownership, testing and operational notes.

| Area | Guide |
|---|---|
| API gateway | [services/gateway/README.md](services/gateway/README.md) |
| Users and identity | [services/users/README.md](services/users/README.md) |
| Languages Java + Python | [services/languages/README.md](services/languages/README.md) |
| Text API | [services/text/README.md](services/text/README.md) |
| Grammar API and correction worker | [services/grammar/README.md](services/grammar/README.md) |
| Performance and metrics | [services/performance/README.md](services/performance/README.md) |\n| Guardrails and moderation | [services/fine-tuning-guardrails/python/README.md](services/fine-tuning-guardrails/python/README.md) |
| Angular frontend | [ai-writing-ui/README.md](ai-writing-ui/README.md) |
| Observability | [observability/README.md](observability/README.md) |
| Demo data scripts | [scripts/README.md](scripts/README.md) |
| CI workflows | [.github/README.md](.github/README.md) |
| Documentation index | [docs/README.md](docs/README.md) |


## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Angular 21, TypeScript, RxJS |
| API gateway | Spring Boot, Spring Cloud Gateway, JWT, Redis |
| Identity | Java 21, Spring Boot, Spring Security, JPA, Flyway |
| Language catalogue | Java 21, Spring Boot, Spring Data Elasticsearch |
| AI / domain APIs | Python, FastAPI, Pydantic |
| Relational database | PostgreSQL 18 |
| Document database | MongoDB 8 |
| Search and RAG | Elasticsearch 9 |
| Cache | Redis 8 |
| Messaging | Apache Kafka 4 |
| Observability | Prometheus, Grafana, Logstash, Kibana |
| Local infrastructure | Docker Compose |

## 📁 Repository Structure

```text
ai-powered-writing/
├── docs/
│   ├── architecture.md
│   └── architecture.svg
├── observability/
│   ├── logstash/
│   └── prometheus/
├── scripts/
│   └── seed_demo_data.py
├── services/
│   ├── gateway/                 # Spring Cloud API gateway
│   ├── users/                   # Identity and user management
│   ├── languages/               # Java language API and Python sidecar
│   ├── text/
│   │   └── python/              # Text, drafts, sentiment and emotion APIs
│   ├── grammar/
│   │   └── python/              # Grammar rules, RAG and correction consumer
│   └── performance/             # Performance event API
├── docker-compose.yml
├── .env.example
├── README-LOCAL-STACK.md
└── pyproject.toml
```

The Angular frontend is maintained in the repository's frontend application directory. Service-specific documentation is available in the relevant service folders.

## 🚀 Getting Started

### Prerequisites

- Docker Desktop or Docker Engine with Docker Compose
- Git
- Node.js and npm for the Angular frontend
- Java 21 and Gradle for running Java services outside Docker
- Python 3.11+ and pip for running Python services outside Docker

### 1. Clone the repository

```bash
git clone https://github.com/kerfaiyass54/ai-powered-writing.git
cd ai-powered-writing
```

### 2. Configure environment variables

Copy the example environment file and replace every sample password with a strong, unique value:

```bash
cp .env.example .env
```

On PowerShell:

```powershell
Copy-Item .env.example .env
```

At minimum, configure:

- `POSTGRES_PASSWORD`
- `MONGO_ROOT_PASSWORD`
- `REDIS_PASSWORD`
- `GRAFANA_ADMIN_PASSWORD`

The Compose configuration also requires a random `JWT_SECRET` of at least 32 bytes. Add it to `.env`. Optional model-backed workflows can use `OPENAI_API_KEY`; without it, documented deterministic fallback paths remain available for selected workflows.

Never commit the real `.env` file or expose model-provider credentials in frontend variables.

### 3. Validate and start the infrastructure

From the repository root:

```bash
docker compose config
docker compose up -d
docker compose ps
```

Follow service logs:

```bash
docker compose logs -f
```

Stop the stack:

```bash
docker compose down
```

To remove persistent local data as well, use `docker compose down -v`. This deletes the named development volumes.

### 4. Start the frontend

Run the Angular application from its frontend directory:

```bash
npm install
npm start
```

If the project uses a different package script, check the frontend `package.json` for the available commands. The default local CORS origin configured by the backend services is `http://localhost:4200`.

### 5. Run services individually (optional)

Each service has its own dependencies and configuration. Examples:

Users service:

```bash
cd services/users
gradle bootRun
```

Languages Java service:

```bash
cd services/languages
gradle bootRun
```

Text service:

```bash
cd services/text/python
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
uvicorn text_service.main:app --reload --port 8003
```

Grammar service:

```bash
cd services/grammar/python
pip install -r requirements.txt
MONGODB_URL=mongodb://localhost:27017 uvicorn grammar_service.main:app --reload --port 8004
```

For complete local infrastructure instructions and published ports, see [README-LOCAL-STACK.md](README-LOCAL-STACK.md).

## 🌐 Local Service URLs

With the default Compose port mappings:

| Service | Local address |
|---|---|
| Angular frontend | http://localhost:4200 |
| API Gateway | http://localhost:8088 |
| Users Service | http://localhost:8080 |
| Language Java API | http://localhost:8081 |
| Language Python API | http://localhost:8000 |
| Text Service | http://localhost:8003 |
| Grammar Service | http://localhost:8004 |
| Performance Service | http://localhost:8082 |\n| Guardrails Service | http://localhost:8005 |
| Elasticsearch | http://localhost:9200 |
| Kibana | http://localhost:5601 |
| PostgreSQL | localhost:5432 |
| MongoDB | localhost:27017 |
| Redis | localhost:6379 |
| Kafka | localhost:9092 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |
| Logstash Beats input | localhost:5044 |

The gateway is the intended entry point for browser API requests. Direct service ports are useful for local development and service diagnostics.

## 🔌 API Overview

### Users Service

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate and receive an access token |
| GET | `/api/users` | List users (ADMIN) |
| GET | `/api/users/{id}` | Retrieve own profile or an admin-accessible profile |
| PUT | `/api/users/{id}` | Update profile |
| PUT | `/api/users/{id}/password` | Change password |
| DELETE | `/api/users/{id}` | Delete account |

Send the access token using `Authorization: Bearer <accessToken>`.

### Text Service

Base path: `/api/v1`.

| Area | Representative endpoints |
|---|---|
| Texts | `/texts`, `/texts/search`, `/texts/{id}` |
| CSV preview | `/texts/import/csv/preview` |
| Sentiments | `/sentiments`, `/sentiments/suggest` |
| Drafts | `/drafts` |
| Predictions | `/predictions` |
| Mistakes | `/mistakes` |
| Grammar correction | `/texts/{id}/corrections` |
| Emotion analysis | `/texts/{id}/emotion-analysis` |
| Conversation search | `/conversations/search` |
| Emotion model management | `/emotion-models/datasets`, `/emotion-models/training-jobs`, `/emotion-models/models` |

### Grammar Service

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/grammar-rules` | Create a grammar rule |
| GET | `/api/v1/grammar-rules` | List, filter and sort rules |
| GET | `/api/v1/grammar-rules/{id}` | Retrieve a rule |
| PUT | `/api/v1/grammar-rules/{id}` | Update a rule |
| DELETE | `/api/v1/grammar-rules/{id}` | Delete a rule |
| POST | `/api/v1/grammar-rag/jobs` | Upload a document for RAG extraction |
| GET | `/api/v1/grammar-rag/jobs/{job_id}` | Read extraction job status |
| POST | `/api/v1/grammar-rag/jobs/{job_id}/cancel` | Cancel a job |
| GET | `/api/v1/corrections/{text_id}` | Retrieve correction results |

### Languages Service

The Java API exposes language catalogue operations under `/api/languages`, including list, retrieve, search, create, update and delete. The Python sidecar provides language-text indexing, retrieval and language intelligence operations.

For interactive API schemas, open the FastAPI documentation endpoint for the relevant Python service (for example, `http://localhost:8003/docs` for Text Service).

## ⚙️ Configuration & Security

- Keep database passwords, `JWT_SECRET` and model API keys in environment variables or a secret manager.
- Use a unique random JWT secret of at least 32 bytes.
- The Users service uses BCrypt password hashing and stateless JWT access tokens; the default token lifetime is 15 minutes.
- Public registration creates USER accounts; ADMIN assignment is not available through public registration.
- The local Compose stack binds published ports to loopback.
- Elasticsearch security is disabled in the local development configuration. Do not expose this stack to untrusted networks.
- Local single-node Kafka and Elasticsearch are development configurations, not production topologies.
- Before production deployment, configure TLS, authentication, backups, resource limits, secret rotation, monitoring and multi-node infrastructure.
- Review service authorization carefully. Some service endpoints and model-management operations are intended for trusted local development and require additional authentication before public exposure.
- Treat uploaded documents and generated AI suggestions as untrusted or advisory content. Review extracted grammar rules and generated sentiment proposals before saving them.
- GoEmotions predictions are estimates of emotions expressed in text, not definitive claims about a writer's internal state.

## 🧪 Demo Data & Validation

The repository includes a deterministic synthetic-data seeder. Install its dependencies from `scripts/requirements.txt`, configure database connection variables to match the local `.env`, and provide a precomputed BCrypt hash through `DEMO_PASSWORD_BCRYPT_HASH` before running:

```bash
python scripts/seed_demo_data.py
```

The seeder is designed to create linked sample records for supported entity families and does not store a plaintext password.

Useful infrastructure checks:

```bash
docker compose config
docker compose ps
docker compose logs --tail=100
```

For Python services, run their tests from the relevant service directory using the test configuration provided there. For Java services, use the Gradle test task. For the frontend, use the scripts declared in its `package.json`.

## 🤝 Contributing

1. Create a focused branch for each change.
2. Keep domain logic inside the service that owns the relevant data.
3. Preserve service boundaries and document changes to inter-service contracts.
4. Add tests for API behavior, validation, authorization and data ownership.
5. Keep asynchronous workflows idempotent and document Kafka event changes.
6. Never commit secrets, local environment files or generated model artifacts.
7. Update service documentation and this README when endpoints, configuration or runtime behavior changes.

---

**An integrated writing platform combining text management, language intelligence and AI-assisted workflows.**
