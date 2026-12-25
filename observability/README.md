# Observability stack

The repository's local observability stack combines Prometheus, Grafana, Logstash and Kibana. It is started by the root `docker-compose.yml`; configuration files live beside this guide.

## Components

| Component | Local URL / port | Role |
|---|---|---|
| Prometheus | http://localhost:9090 | Scrapes and retains metrics (15 days in Compose) |
| Grafana | http://localhost:3000 | Dashboards and metric exploration |
| Logstash | TCP 5044; monitoring API 9600 | Receives structured application logs and forwards them to Elasticsearch |
| Kibana | http://localhost:5601 | Explore log indices stored in Elasticsearch |
| Elasticsearch | http://localhost:9200 | Search and log storage backend |

All published ports bind to loopback in the development Compose file.

## Configuration locations

- `prometheus/prometheus.yml`: scrape targets and scrape configuration.
- `logstash/pipeline/`: Logstash input, filter and output pipeline.
- Grafana state is persisted in the `grafana_data` named volume.
- Prometheus time-series data is persisted in `prometheus_data`.
- Elasticsearch data is persisted in `es_data`.

## Run and inspect

From the repository root:

```bash
docker compose up -d prometheus grafana logstash kibana elasticsearch
docker compose ps
docker compose logs -f prometheus grafana logstash kibana
```

Grafana's initial admin username defaults to `admin`; set `GRAFANA_ADMIN_PASSWORD` in `.env`. Do not reuse a default or sample password.

Spring services expose Actuator Prometheus endpoints where configured. The Performance service exposes `/actuator/prometheus`. Review the Prometheus scrape configuration before assuming a service is being scraped.

## Security

The Compose Elasticsearch node has security disabled and is suitable only for local development. Do not expose these ports to an untrusted network. Production observability requires authenticated TLS, restricted network access, secret management, retention policies, backups and resource limits.

See [local infrastructure](../README-LOCAL-STACK.md) and [system architecture](../docs/architecture.md).
