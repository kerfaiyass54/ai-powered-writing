# Guardrails Service

Python/FastAPI service for administrator-managed content policies and asynchronous Kafka moderation.

## Flow

1. The chat/text API submits `POST /api/v1/guardrails/moderation/requests`.
2. The service publishes `guardrails.moderation.request`.
3. The worker loads active policies, evaluates the message, redacts private data and stores a privacy-minimized audit event in MongoDB.
4. The worker publishes the decision to `guardrails.moderation.decision`.
5. The chat orchestrator consumes the decision (correlate by `request_id`) and generates a response only when `allowed=true`. For `review` or `block`, do not call the answer model.

## Policy administration

All policy CRUD and feedback endpoints require `X-Guardrails-Admin-Token`. Keep this secret server-side; never expose it in Angular. Put these endpoints behind the authenticated ADMIN gateway route before production.

- `POST /api/v1/guardrails/policies`
- `GET /api/v1/guardrails/policies`
- `GET /api/v1/guardrails/policies/{id}`
- `PATCH /api/v1/guardrails/policies/{id}`
- `DELETE /api/v1/guardrails/policies/{id}`
- `POST /api/v1/guardrails/feedback`

## Runtime

Environment: `MONGODB_URL`, `MONGODB_DATABASE`, `KAFKA_BOOTSTRAP_SERVERS`, `GUARDRAILS_ADMIN_TOKEN`, `GUARDRAILS_STORE_REDACTED_SAMPLES`.

Run locally:

```bash
pip install -r requirements.txt
MONGODB_URL=mongodb://localhost:27017 KAFKA_BOOTSTRAP_SERVERS=localhost:9092 GUARDRAILS_ADMIN_TOKEN=change-me uvicorn guardrails_service.main:app --reload --port 8005
```

The baseline classifier detects common private-data formats and applies administrator-defined regular-expression policies. Add and validate a dedicated multilingual content-safety model before production; keyword/regex rules alone cannot reliably understand nudity, sexual content, violence, hate or context. Keep human-reviewed feedback separate from training and only use appropriately consented, redacted data for future model training.
