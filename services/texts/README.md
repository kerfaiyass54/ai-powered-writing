# Texts service

Spring Boot service for user-authored writing texts. The domain entity maps the requested
fields: `id`, `title`, `description`, `content`, `creatorId`, and `date`.
The creation timestamp is assigned by the service and is immutable after creation.

## Run

From this directory:

```bash
./gradlew bootRun
```

Configure `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD` for PostgreSQL.
The default local connection targets database `texts` on port 5432.

## HTTP API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/texts` | List texts |
| GET | `/api/texts?creatorId=42` | List a creator's texts |
| GET | `/api/texts/{id}` | Fetch one text |
| GET | `/api/texts/search?q=essay` | Search title, description, and content |
| POST | `/api/texts` | Create a text |
| PUT | `/api/texts/{id}` | Update title, description, and content |
| DELETE | `/api/texts/{id}` | Delete a text |

Example create request:

```json
{
  "title": "First draft",
  "description": "A short introduction",
  "content": "Writing starts with a clear idea.",
  "creatorId": 42
}
```

Missing IDs return 404; request validation failures return 400.
