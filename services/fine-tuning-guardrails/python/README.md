# Guardrails Service

FastAPI service for administrator-managed content policies and asynchronous Kafka moderation.

## Architecture and decision flow

1. The chat/text API submits a message to \`POST /api/guardrails/moderation/requests\` (gateway) or \`POST /api/v1/guardrails/moderation/requests\` (direct service).
2. The API publishes \`guardrails.moderation.request\`.
3. The worker loads active policies, evaluates the message, redacts private data and stores a privacy-minimized audit event in MongoDB.
4. The worker publishes \`guardrails.moderation.decision\`.
5. The chat orchestrator correlates by \`request_id\`. Generate an answer only when \`allowed=true\`. For \`review\` or \`block\`, do not call the answer model.

The result endpoint is \`GET /api/guardrails/moderation/requests/{request_id}\` (or the direct-service \`/api/v1/guardrails/...\` equivalent).

## Policy administration

All policy CRUD and feedback endpoints require \`X-Guardrails-Admin-Token\`. Keep this secret server-side; never expose it in Angular. The gateway currently requires a valid JWT for all proxied requests, but production administration must additionally enforce the ADMIN role before forwarding these operations.

- \`POST /api/guardrails/policies\` — create
- \`GET /api/guardrails/policies\` — list/filter
- \`GET /api/guardrails/policies/{id}\` — retrieve
- \`PATCH /api/guardrails/policies/{id}\` — update
- \`DELETE /api/guardrails/policies/{id}\` — delete
- \`POST /api/guardrails/feedback\` — save reviewed labels

Policy categories: \`private_data\`, \`nudity\`, \`sexual_content\`, \`profanity\`, \`violence\`, \`hate\`, \`self_harm\`, and \`spam\`. Policies support severity 1–5, enable/disable, and \`block\`, \`review\`, or \`allow\` actions.

## Runtime

Environment: \`MONGODB_URL\`, \`MONGODB_DATABASE\`, \`KAFKA_BOOTSTRAP_SERVERS\`, \`GUARDRAILS_ADMIN_TOKEN\`, \`GUARDRAILS_STORE_REDACTED_SAMPLES\`.

Run locally:

\`\`\`bash
pip install -r requirements.txt
MONGODB_URL=mongodb://localhost:27017 KAFKA_BOOTSTRAP_SERVERS=localhost:9092 GUARDRAILS_ADMIN_TOKEN=change-me uvicorn guardrails_service.main:app --reload --port 8005
\`\`\`

## Important classifier limitation

The baseline classifier deterministically detects common private-data formats (email, IBAN, payment-card-like numbers, phone numbers and password assignments) and applies administrator-defined regular-expression policies. It is not a perfect semantic safety model. Regex alone cannot reliably understand nudity, sexual content, violence, hate or context. Before production, add a validated multilingual content moderation model, evaluate false positives/negatives on an approved dataset, and retain a human-review path. Do not train on raw prompts or sensitive data; use redacted, consented and reviewed examples under an explicit retention policy.
