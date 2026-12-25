# GitHub Actions workflows

Workflow definitions are stored in `.github/workflows/`. They provide service-scoped validation so changes can be checked without treating the repository as one monolithic build.

## Workflow inventory

| Workflow | Scope | Validation |
|---|---|---|
| `users-service.yml` | Users Java service | Gradle build/test |
| `languages-service.yml` | Languages Java service and frontend paths | Service build/test and configured checks |
| `language-python.yml` | Languages Python sidecar | Dependency install and Python compilation |
| `text-service.yml` | Text FastAPI service | Dependency install, compilation and tests |
| `grammar-service.yml` | Grammar FastAPI service | Dependency install, compilation and pytest |

The exact path filters, runtime versions and job steps are authoritative in each workflow YAML file. Read the workflow before changing CI assumptions.

## Local equivalents

- Java services: run `gradle test` from the service directory.
- Python services: install that service's `requirements.txt`, then run `python -m compileall` and its configured pytest suite.
- Angular: from `ai-writing-ui`, run `npm ci`, `npm test` and `npm run build`.

## Adding or changing a service

1. Add a focused workflow or extend the appropriate existing workflow.
2. Include the service's build files, source, tests, Dockerfile and workflow file in path filters.
3. Pin or constrain runtime/dependency versions consistently with the service.
4. Keep secrets in GitHub Actions secrets or the deployment secret manager; never in workflow YAML.
5. Update this inventory when workflows are added, renamed or removed.
