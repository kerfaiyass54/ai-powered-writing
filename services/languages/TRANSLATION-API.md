# Translation agent

The Python Language Service exposes `POST /translate`. It accepts `text`,
`sourceLanguageId`, `targetLanguageId`, optional `tone`, and optional
`userId`. The agent retrieves target-language reference passages and matching
terminology from Elasticsearch, then calls the configured OpenAI-compatible
chat-completions provider to produce a translation and short notes.

When userId is supplied, the completed translation is also saved to the
`language-translations` Elasticsearch index for the translation-history API.
Configure `OPENAI_API_KEY`, `LANGUAGE_AGENT_MODEL`,
`LANGUAGE_AGENT_BASE_URL`, `LANGUAGE_DOCUMENT_INDEX` and
`LANGUAGE_TERM_INDEX`. The user ID is currently caller-supplied; bind it to
the authenticated account identity before production use.
