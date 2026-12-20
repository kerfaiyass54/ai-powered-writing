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

Endpoints: PostgreSQL 5432, MongoDB 27017, Elasticsearch 9200, Text Service (including emotion model APIs) 8003, Language Python API 8000, Language Java API 8081, Kibana 5601,
Logstash TCP 5044, Redis 6379, Kafka 9092, Prometheus 9090, Grafana 3000.
