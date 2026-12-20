# Language proofreading API

The Python Language Service exposes `POST /proofread` with `text` and
`languageId`. It returns the original text, corrected text, and a list of
language mistakes with category, original text, suggested replacement,
explanation and character offsets.

Supported categories include spelling, grammar, punctuation, word choice,
sentence order and style. Returned offsets are checked against the exact
original substring before they are included. Configure `OPENAI_API_KEY`,
`LANGUAGE_AGENT_MODEL` and `LANGUAGE_AGENT_BASE_URL`.
