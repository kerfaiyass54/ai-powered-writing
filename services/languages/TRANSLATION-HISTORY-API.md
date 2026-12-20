# Translation history API

Translation records are stored in the `language-translations` Elasticsearch
index. Each record contains `id`, `userId`, source and target language IDs,
source text, translated text, notes and timestamps.

- `POST /translations` — save a translation record
- `GET /translations?userId=...` — list a user's records (optional limit/offset)
- `GET /translations/{id}?userId=...` — retrieve one owned record
- `PUT /translations/{id}` — update an owned record
- `DELETE /translations/{id}?userId=...` — delete an owned record

The API checks that the supplied userId matches the stored record on reads,
updates and deletes. The caller-supplied userId is not authentication; connect
these operations to the authenticated user principal before production use.
