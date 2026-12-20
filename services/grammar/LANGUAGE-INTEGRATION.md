# Language-agent correction integration

The Kafka correction consumer can enrich its normal grammar result with
language-specific spelling, grammar, punctuation, word-choice and sentence-order
findings. Configure `LANGUAGE_PROOFREAD_URL` to the Language Service
`/proofread` endpoint. Text Service callers may pass `languageId` to
`POST /api/v1/texts/{id}/corrections?languageId=...`; that value is forwarded
with the Kafka request. The stored correction document includes the existing
`mistakes` plus `language_mistakes`, `all_mistakes`, and their counts.
If the language agent is unavailable, the normal grammar result is still saved.
