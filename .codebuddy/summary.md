# Project Summary

## Overview

This repository contains a multi-service application for AI-assisted writing. It combines an Angular web interface with backend services for text management, grammar correction and retrieval-augmented generation (RAG), user and language data, and performance-event tracking. The project also includes local-stack documentation and observability configuration.

The listed files indicate a service-oriented architecture. Python services handle text and grammar functionality, while Java services provide user, language, and performance APIs. Dockerfiles and a Docker Compose file support containerized deployment.

## Languages, frameworks, and main libraries

- **TypeScript and Angular** — the `ai-writing-ui` frontend. The project includes Angular app configuration and routing, page components, shared UI components, and TypeScript application/test configuration.
- **Python** — used by the grammar and text services, plus lightweight Python components under fine-tuning guardrails, keyboard, and languages. The grammar service is organized into API, application, domain, infrastructure, corrections, and RAG modules.
- **Java and Spring Boot** — used by the users, languages, and performance services. Their Gradle build files and Spring configuration are included.
- **SQL** — a Flyway migration creates the users table.
- **Docker and Docker Compose** — container build files exist for several services, and the repository includes a Compose file for orchestration.
- **Prometheus and Logstash** — observability configuration is present for metrics collection and log processing.
- **MongoDB, Elasticsearch, and Kafka** — reflected in repository and messaging implementations for persistence, conversation search, and correction-event publishing.
- **Testing** — Angular component and application specs are present, as are Python tests for the grammar pipeline/API and text service.

The supplied file inventory does not expose package manifests or dependency declarations for every service, so specific framework and library versions cannot be confirmed from it.

## Project purpose and major areas

- **Writing UI:** An Angular interface with user and admin sections, including a writing editor, text history, text management, grammar-rule administration, RAG administration, and a component showcase.
- **Text service:** A Python API for texts, conversations, corrections, and CSV import. It has application services, domain models and repositories, MongoDB persistence, Elasticsearch-backed conversation search, and Kafka correction publishing.
- **Grammar service:** A Python API for corrections, grammar rules, and RAG operations. It includes grammar-rule domain and persistence layers, correction agents and consumers, and RAG ingestion/retrieval components.
- **Users service:** A Java service for user-related APIs, with a database migration for its initial schema.
- **Languages service:** Java and Python language-service components are present.
- **Performance service:** A Java service for performance-event APIs and persistence.
- **Fine-tuning guardrails and keyboard:** Python package directories with dependency manifests; further implementation detail is not shown in the supplied inventory.
- **Observability:** Prometheus and Logstash configuration.
- **Local development/deployment:** Root-level local-stack documentation and Docker Compose configuration.

## Build, configuration, and project files

Full paths to the identified build, configuration, and project-related files:

- `/README-LOCAL-STACK.md`
- `/docker-compose.yml`
- `/ai-writing-ui/README.md`
- `/ai-writing-ui/angular.json`
- `/ai-writing-ui/package.json`
- `/ai-writing-ui/src/app/config/ui.config.ts`
- `/ai-writing-ui/tsconfig.json`
- `/ai-writing-ui/tsconfig.app.json`
- `/ai-writing-ui/tsconfig.spec.json`
- `/ai-writing-ui/src/index.html`
- `/ai-writing-ui/src/styles.css`
- `/services/fine-tuning-guardrails/python/requirements.txt`
- `/services/fine-tuning-guardrails/python/__init__.py`
- `/services/grammar/python/Dockerfile`
- `/services/grammar/python/README.md`
- `/services/grammar/python/requirements.txt`
- `/services/grammar/python/grammar_service/main.py`
- `/services/grammar/python/tests/test_api.py`
- `/services/grammar/python/tests/test_rag_pipeline.py`
- `/services/keyboard/python/requirements.txt`
- `/services/keyboard/python/__init__.py`
- `/services/languages/Dockerfile`
- `/services/languages/README.md`
- `/services/languages/build.gradle`
- `/services/languages/settings.gradle`
- `/services/languages/python/Dockerfile`
- `/services/languages/python/requirements.txt`
- `/services/languages/python/app.py`
- `/services/languages/src/main/resources/application.yml`
- `/services/performance/Dockerfile`
- `/services/performance/README.md`
- `/services/performance/build.gradle`
- `/services/performance/settings.gradle`
- `/services/performance/src/main/resources/application.yml`
- `/services/performance/src/main/resources/logback-spring.xml`
- `/services/text/README.md`
- `/services/text/python/Dockerfile`
- `/services/text/python/README.md`
- `/services/text/python/requirements.txt`
- `/services/text/python/tests/test_api.py`
- `/services/text/python/tests/test_text_service.py`
- `/services/users/Dockerfile`
- `/services/users/README.md`
- `/services/users/build.gradle`
- `/services/users/settings.gradle`
- `/services/users/src/main/resources/application.yml`
- `/services/users/src/main/resources/db/migration/V1__create_users.sql`
- `/observability/prometheus/prometheus.yml`
- `/observability/logstash/pipeline/logstash.conf`

## Source-code directories

- **Angular frontend:** `/ai-writing-ui/src/`
  - Application, routing, and configuration: `/ai-writing-ui/src/app/`
  - API clients: `/ai-writing-ui/src/app/core/services/`
  - Admin pages: `/ai-writing-ui/src/app/pages/admin-features/`
  - User pages: `/ai-writing-ui/src/app/pages/user-features/`
  - Component showcase: `/ai-writing-ui/src/app/pages/component-showcase/`
  - Shared components: `/ai-writing-ui/src/app/shared/components/`
- **Grammar service:** `/services/grammar/python/grammar_service/`
  - API endpoints: `api/v1/endpoints/`
  - Application services: `application/services/`
  - Correction processing: `corrections/`
  - Domain entities and repositories: `domain/`
  - Persistence: `infrastructure/persistence/`
  - RAG implementation: `rag/`
  - Tests: `/services/grammar/python/tests/`
- **Text service:** `/services/text/python/text_service/`
  - API endpoints: `api/v1/endpoints/`
  - Application services: `application/services/`
  - Configuration: `core/`
  - Domain entities and repositories: `domain/`
  - Messaging, persistence, and search: `infrastructure/`
  - Tests: `/services/text/python/tests/`
- **Users Java service:** `/services/users/src/main/java/com/aiwriting/users/`
- **Languages Java service:** `/services/languages/src/main/java/com/aiwriting/languages/`
- **Languages Python service:** `/services/languages/python/`
- **Performance Java service:** `/services/performance/src/main/java/com/aiwriting/performance/`
- **Fine-tuning guardrails Python package:** `/services/fine-tuning-guardrails/python/`
- **Keyboard Python package:** `/services/keyboard/python/`

## Documentation locations

- Root local-stack guide: `/README-LOCAL-STACK.md`
- Angular frontend documentation: `/ai-writing-ui/README.md`
- Shared-component documentation: `/ai-writing-ui/src/app/shared/components/README.md`
- Grammar service documentation: `/services/grammar/python/README.md`
- Text service documentation: `/services/text/README.md` and `/services/text/python/README.md`
- Languages service documentation: `/services/languages/README.md`
- Performance service documentation: `/services/performance/README.md`
- Users service documentation: `/services/users/README.md`