# Performance Service

Spring Boot 4 / Java 21 service for recording performance events and exposing operational metrics. It stores event data in the dedicated MongoDB `performance` database, uses Redis for its configured cache integration, and emits structured JSON logs to stdout and Logstash.

## Technology stack

- Java 21, Gradle and Spring Boot 4.0.1.
- Spring Web, Spring Data MongoDB, Spring Data Redis and Spring Cache.
- Spring Boot Actuator and Micrometer Prometheus registry.
- Logstash Logback Encoder 8.1 for structured logging.
- Docker Compose service: `performance-service`.

## Configuration

Configuration is defined in `src/main/resources/application.yml`.

| Variable | Default | Purpose |
|---|---|---|
| `SERVER_PORT` | `8082` | HTTP listener |
| `MONGODB_URI` | Local MongoDB URI for database `performance` | MongoDB connection |
| `REDIS_HOST` | `localhost` | Redis hostname |
| `REDIS_PORT` | `6379` | Redis port |
| `REDIS_PASSWORD` | empty | Redis authentication |
| `LOGSTASH_HOST` | Configured by logging setup | Logstash destination |
| `LOGSTASH_PORT` | `5044` | Logstash TCP input |

Compose injects `MONGODB_URI` with the root Mongo credentials and the `performance` database, plus Redis connection settings. Keep secrets in `.env` or a secret manager.

## Run locally

Start MongoDB and Redis, then:

```bash
cd services/performance
gradle bootRun
```

The API listens on port 8082. Run tests with `gradle test` and build with `gradle bootJar`.

## Docker

The service Dockerfile uses a Gradle 9.2 / JDK 21 build stage and a Java 21 JRE runtime stage. It runs as a non-root user (UID 10001) and exposes port 8082. Root Compose maps it to `127.0.0.1:8082`.

## Observability

- Health and info: Spring Boot Actuator.
- Prometheus metrics: `/actuator/prometheus`.
- Metrics and health endpoints exposed by configuration: `health,info,prometheus,metrics`.
- Structured logs are written to stdout and Logstash TCP port 5044; Logstash forwards events to Elasticsearch for Kibana exploration.

## Security and operations

Do not expose management endpoints publicly without authentication and network restrictions. Use authenticated TLS for MongoDB, Redis and log transport in production. Configure retention, backups, resource limits and alerting before production deployment.

## Related guides

- [Observability stack](../../observability/README.md)
- [Local infrastructure](../../README-LOCAL-STACK.md)
- [Architecture](../../docs/architecture.md)
