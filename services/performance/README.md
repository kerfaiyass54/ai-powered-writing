# Performance service

Spring Boot 4 / Java 21 service that stores performance events in MongoDB,
exposes Actuator and Prometheus metrics, and emits structured JSON logs to both
stdout and Logstash over TCP (5044). Grafana reads Prometheus metrics; Kibana
explores the Elasticsearch indices populated by the Logstash pipeline.

Set `MONGODB_URI`, `LOGSTASH_HOST` and `LOGSTASH_PORT` for the environment.
Run with `gradle bootRun`; API is on port 8082 and metrics at
`/actuator/prometheus`. For production, secure the management endpoints and
configure authenticated TLS for MongoDB and the log transport.
