# Language RAG

The Python sidecar indexes language-specific reference documents as overlapping
chunks in Elasticsearch, retrieves relevant chunks, and can extract terminology
using an OpenAI-compatible chat-completions API. Extracted terms are saved
through the Java Language Service at `LANGUAGE_API_URL`.

## Endpoints

- `POST /rag/documents` — index a document with languageId, title, text and optional source.
- `GET /rag/documents/{id}` — reconstruct a document from its chunks.
- `POST /rag/search` — retrieve relevant chunks filtered by languageId.
- `POST /rag/documents/{id}/extract-terms` — extract and save terms for that document.

## Configuration

- `ELASTICSEARCH_URL` (default `http://localhost:9200`)
- `LANGUAGE_API_URL` (default `http://localhost:8081/api`)
- `OPENAI_API_KEY` (required only for agentic term extraction)
- `LANGUAGE_AGENT_MODEL` (default `gpt-4o-mini`)
- `LANGUAGE_AGENT_BASE_URL` (default OpenAI API base URL)

Documents are scoped by languageId during retrieval. The extraction agent is
instructed not to invent meanings/examples; extracted records should still be
reviewed by an administrator before being treated as authoritative terminology.
Protect ingestion and term-extraction routes with authentication before public
deployment.
