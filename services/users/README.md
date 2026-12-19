# Users service

Spring Boot REST service backed by PostgreSQL. Java 21, Spring Boot 4.0.1,
Spring Data JPA, Bean Validation, Flyway migrations, Actuator and Prometheus metrics.

Configure `DATABASE_URL`, `DATABASE_USERNAME` and `DATABASE_PASSWORD`.
The schema is managed by Flyway; Hibernate uses validation rather than
automatically modifying the database.

Run from this directory with `gradle bootRun`; API is on port 8080.
