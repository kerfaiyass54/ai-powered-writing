# Users Service

Spring Boot 4 / Java 21 identity service backed by PostgreSQL and Flyway.
The API uses stateless JWT bearer authentication and BCrypt password hashing.

## Configuration

Required:
- `DATABASE_URL`
- `DATABASE_USERNAME`
- `DATABASE_PASSWORD`
- `JWT_SECRET`: a unique random secret of at least 32 bytes. Keep it outside source control and rotate it deliberately.

Optional:
- `JWT_EXPIRATION_SECONDS` (default 900 seconds)
- `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD`: create the first administrator if that email does not already exist. Supply these only through a secret manager or local .env file.

Existing accounts migrated from V1 have no known password and cannot log in until a controlled password-reset flow is completed. Passwords are never returned by API responses.

## Authentication

- `POST /api/auth/register` — register a USER and receive an access token.
- `POST /api/auth/login` — authenticate with email and password.
- Send the returned token as `Authorization: Bearer <accessToken>`.

Passwords must contain 12–72 characters. BCrypt strength is 12. Access tokens are HS256 signed and expire after 15 minutes by default. This service does not issue refresh tokens.

## User management

- `GET /api/users` — ADMIN only; returns up to 100 users.
- `GET /api/users/{id}` — own profile or ADMIN.
- `PUT /api/users/{id}` — update own name/email or ADMIN.
- `PUT /api/users/{id}/password` — change own password or ADMIN (current password is required).
- `DELETE /api/users/{id}` — delete own account or ADMIN.

Responses contain id, name, email, dateCreated and role. The password hash is never serialized.
Roles are USER and ADMIN; public registration cannot assign ADMIN.

## Database

Flyway V2 migrates the original display_name field to name and adds password_hashed,
date_created and role. Existing accounts receive a reset-required sentinel instead
of a usable default password. Hibernate validates the schema and does not auto-update it.

## Local development

Run from this directory with `gradle bootRun`, or use the root Docker Compose stack.
The service listens on port 8080. Do not expose it publicly without TLS, rate limiting
for login/register, monitoring, secure secret management and a tested account recovery flow.
