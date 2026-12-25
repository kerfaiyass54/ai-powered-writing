# Documentation Index

This directory contains cross-service technical documentation. Service-specific setup and configuration belongs beside each service's implementation so it can be maintained with the code.

## Architecture

- [System architecture](architecture.md) — runtime components, request flows, data ownership and integration boundaries.
- [Architecture diagram](architecture.svg) — visual component map.
- [Local stack](../README-LOCAL-STACK.md) — Docker Compose setup, ports, volumes and local safety notes.

## Service guides

- [API Gateway](../services/gateway/README.md)
- [Users / Identity](../services/users/README.md)
- [Languages domain](../services/languages/README.md)
  - [Python language intelligence API](../services/languages/python/README.md)
- [Text domain](../services/text/README.md)
  - [Text FastAPI implementation](../services/text/python/README.md)
- [Grammar domain](../services/grammar/README.md)
  - [Grammar FastAPI implementation](../services/grammar/python/README.md)
- [Performance service](../services/performance/README.md)
- [Angular frontend](../ai-writing-ui/README.md)

## Supporting folders

- [Observability stack](../observability/README.md) — Prometheus, Grafana, Logstash and Kibana.
- [Scripts and demo data](../scripts/README.md) — synthetic data seeding and local utility instructions.
- [GitHub Actions](../.github/README.md) — CI workflow inventory and local equivalents.

## Documentation maintenance checklist

When changing a service, update the relevant guide with:

1. Purpose, ownership and architectural boundaries.
2. Runtime, language/framework versions and direct dependencies.
3. Required and optional environment variables with defaults.
4. Local install, run, test and build commands.
5. Docker image, exposed port, health checks, volumes and Compose dependencies.
6. API routes, event topics and upstream/downstream integrations.
7. Database collections/indexes and data ownership.
8. Security assumptions, operational limits and troubleshooting steps.

Document only behavior that exists in the source or deployment configuration. Mark planned or reserved capabilities explicitly; do not present them as active runtime features.
