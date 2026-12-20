# Language terms API

Terms are stored in the `language-terms` Elasticsearch index and linked to a
language by `languageId`. Each term contains `id`, `languageId`, `synonym`
(an array of strings), `examples` (an array of strings), and `meaning`.

- `GET /api/terms?languageId=...` — list all terms or filter by language
- `GET /api/terms/{id}` — get a term
- `GET /api/terms/lookup?languageId=...&word=...` — look up matching meaning/synonym entries
- `POST /api/terms` — create
- `PUT /api/terms/{id}` — update
- `DELETE /api/terms/{id}` — delete

Create and update validate that the referenced language exists. Protect write
operations with administrator authorization before public deployment.
