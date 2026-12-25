# API Gateway

Spring Boot 4 / Java 21 edge service. The gateway is the browser-facing API entry point: it validates bearer JWTs, routes requests to domain services, and uses Redis for idempotency support.

## Runtime and dependencies

- Java 21; Gradle; Spring Boot 4.0.1.
- Spring MVC/WebFlux, Spring Security, OAuth2 Resource Server.
- Spring Data Redis for gateway idempotency.
- Spring Boot Actuator for health and Prometheus metrics.
- Docker Compose service: `api-gateway`; container and host port: `8088`.

## Request flow

1. The Angular client sends an API request to `http://localhost:8088`.
2. The gateway validates the bearer JWT using the shared `JWT_SECRET`.
3. The gateway forwards the request to the configured service URL.
4. Redis supports idempotency records; the configured TTL defaults to 24 hours.

The Users service issues tokens. The gateway and Users service must use the same JWT secret and compatible issuer/signing configuration.

## Configuration

Values are read from `src/main/resources/application.yml` and environment variables.

| Variable | Default / Compose value | Purpose |
|---|---|---|
| `SERVER_PORT` | `8088` | HTTP listener |
| `JWT_SECRET` | required in Compose | Shared JWT signing/validation secret |
| `JWT_ISSUER` | `ai-powered-writing-users` | Expected JWT issuer |
| `REDIS_HOST` | `localhost` / `redis` in Compose | Redis hostname |
| `REDIS_PORT` | `6379` | Redis port |
| `REDIS_PASSWORD` | empty locally; required by Compose | Redis authentication |
| `IDEMPOTENCY_TTL` | `24h` | Idempotency record lifetime |
| `USERS_SERVICE_URL` | `http://users-service:8080` | Users upstream |
| `LANGUAGES_SERVICE_URL` | `http://languages-java:8081` | Languages Java upstream |
| `PERFORMANCE_SERVICE_URL` | `http://performance-service:8082` | Performance upstream |
| `TEXT_SERVICE_URL` | `http://text-service:8003` | Text upstream |
| `GRAMMAR_SERVICE_URL` | `http://grammar-service:8004` | Grammar upstream |
| `KEYBOARD_SERVICE_URL` | `http://keyboard-service:8005` | Reserved/configurable keyboard upstream |

Set upstream URLs to service DNS names inside Compose and to localhost ports when running the gateway outside Docker. Do not commit secrets.

## Run locally

Start Redis and the downstream services first, then:

```bash
cd services/gateway
gradle bootRun
```

The service listens on port 8088 by default. Run tests with:

```bash
gradle test
```

Build the deployable JAR with `gradle bootJar`.

## Docker

The root Compose file builds this service from `services/gateway`, injects the JWT and Redis settings, and maps `127.0.0.1:8088:8088`. The port is loopback-bound for local development.

## Operations and security

- Keep `JWT_SECRET` identical between the Users service and gateway; use a random secret of at least 32 bytes.
- Keep Redis private and authenticated. Do not expose Redis or the gateway's internal network to untrusted clients.
- Actuator exposure is limited to health, info and Prometheus in the service configuration.
- Add TLS termination, rate limiting, request-size limits, security headers, distributed tracing and production-grade Redis availability before public deployment.
- Validate authorization at the owning domain service as well as at the gateway; routing is not a substitute for resource-level authorization.

## Related guides

- [Users service](../users/README.md)
- [Languages service](../languages/README.md)
- [Text service](../text/README.md)
- [Grammar service](../grammar/README.md)
- [Local infrastructure](../../README-LOCAL-STACK.md)
- [System architecture](../../docs/architecture.md)
