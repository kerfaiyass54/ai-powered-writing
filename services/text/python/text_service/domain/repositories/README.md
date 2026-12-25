# Text domain persistence

Text records, drafts, predictions, mistakes and sentiments are separate MongoDB collections owned by Text Service. Grammar rules remain owned by Grammar Service. Conversation history remains in Elasticsearch. Sentiment suggestions from document analysis are proposals only; administrators must approve and create them through the Sentiment API.
