# Local infrastructure

Copy `.env.example` to `.env` and replace all sample passwords before starting:

```bash
cp .env.example .env
docker compose config
docker compose up -d
docker compose ps
```

Published ports bind to loopback. Persistent data uses named volumes and services
restart unless stopped. Elasticsearch security is disabled only for local development;
never expose this stack to an untrusted network. Single-node Kafka and Elasticsearch
are for development, not production. Production requires secret management, TLS,
authentication, backups, resource limits and multi-node clusters.

Endpoints: PostgreSQL 5432, MongoDB 27017, Elasticsearch 9200, Text Service (including emotion model APIs) 8003, Language Python API 8000, Language Java API 8081, Performance API 8082, Kibana 5601,
Logstash TCP 5044, Redis 6379, Kafka 9092, Prometheus 9090, Grafana 3000.


## Architecture and demo data

See [the architecture guide](docs/architecture.md) and [the branded system diagram](docs/architecture.svg). To add 50 linked synthetic records per persisted entity family, install the seeder dependencies and follow the instructions in the architecture guide. Set the database connection variables to match your local .env file and provide a BCrypt hash through DEMO_PASSWORD_BCRYPT_HASH; the seeder never accepts a plaintext password.
