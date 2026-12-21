"""Seed deterministic, linked demo records across the AI Writing data stores.

Run after the local databases are healthy:
    python -m pip install -r scripts/requirements.txt
    DEMO_PASSWORD_BCRYPT_HASH='<bcrypt-hash>' python scripts/seed_demo_data.py

This script is intentionally idempotent. It only writes records with the demo-* prefix
(or the reserved demo user IDs) and never deletes application data.
"""

from __future__ import annotations

import os
import re
from urllib.parse import quote_plus
from datetime import datetime, timedelta, timezone
from typing import Any

import psycopg
from dotenv import load_dotenv
from elasticsearch import Elasticsearch, helpers
from pymongo import MongoClient, ReplaceOne

load_dotenv()

NOW = datetime.now(timezone.utc)
COUNT = 60
USER_ID_START = 90001
PASSWORD_HASH = os.getenv("DEMO_PASSWORD_BCRYPT_HASH", "")
MONGO_USERNAME = quote_plus(os.getenv("MONGO_ROOT_USERNAME", "root"))
MONGO_PASSWORD = quote_plus(os.getenv("MONGO_ROOT_PASSWORD", ""))
MONGO_URL = os.getenv(
    "MONGODB_URL",
    f"mongodb://{MONGO_USERNAME}:{MONGO_PASSWORD}@localhost:27017/?authSource=admin",
)
MONGO_DATABASE = os.getenv("MONGODB_DATABASE", "ai_writing")
MONGO_TEXT_COLLECTION = os.getenv("MONGODB_TEXT_COLLECTION", "texts")
ELASTICSEARCH_URL = os.getenv("ELASTICSEARCH_URL", "http://localhost:9200")
CONVERSATIONS_INDEX = os.getenv("ELASTICSEARCH_CONVERSATIONS_INDEX", "text-conversations")
PERFORMANCE_MONGODB_DATABASE = os.getenv("PERFORMANCE_MONGODB_DATABASE", "performance")


def require_password_hash() -> None:
    if not re.match(r"^\$2[aby]\$\d{2}\$.{53}$", PASSWORD_HASH):
        raise SystemExit(
            "Set DEMO_PASSWORD_BCRYPT_HASH to a valid BCrypt hash (cost 10–14). "
            "The seeder will not store plaintext passwords."
        )


def users() -> list[dict[str, Any]]:
    return [
        {
            "id": USER_ID_START + index,
            "name": f"Demo Writer {index + 1:03d}",
            "email": f"demo.writer.{index + 1:03d}@example.test",
            "role": "ADMIN" if index == 0 else "USER",
            "password_hashed": PASSWORD_HASH,
            "date_created": NOW - timedelta(days=COUNT - index),
        }
        for index in range(COUNT)
    ]


def seed_postgres(records: list[dict[str, Any]]) -> None:
    connection_string = os.getenv("POSTGRES_DSN") or (
        "postgresql://"
        f"{quote_plus(os.getenv('POSTGRES_USER', 'app'))}:"
        f"{quote_plus(os.getenv('POSTGRES_PASSWORD', ''))}@"
        f"{os.getenv('PGHOST', 'localhost')}:"
        f"{os.getenv('PGPORT', '5432')}/"
        f"{os.getenv('POSTGRES_DB', 'users')}"
    )
    with psycopg.connect(connection_string) as connection:
        with connection.cursor() as cursor:
            cursor.executemany(
                """
                INSERT INTO users (id, name, email, password_hashed, date_created, role)
                VALUES (%(id)s, %(name)s, %(email)s, %(password_hashed)s,
                        %(date_created)s, %(role)s)
                ON CONFLICT (id) DO UPDATE SET
                    name = EXCLUDED.name,
                    email = EXCLUDED.email,
                    password_hashed = EXCLUDED.password_hashed,
                    role = EXCLUDED.role
                """,
                records,
            )
            cursor.execute(
                """
                SELECT setval(
                    pg_get_serial_sequence('users', 'id'),
                    GREATEST((SELECT COALESCE(MAX(id), 1) FROM users), 1),
                    true
                )
                """
            )


def languages() -> list[dict[str, Any]]:
    catalogue = [
        ("en", "English", "United Kingdom"),
        ("en-US", "English (US)", "United States"),
        ("fr", "French", "France"),
        ("de", "German", "Germany"),
        ("es", "Spanish", "Spain"),
        ("it", "Italian", "Italy"),
        ("pt", "Portuguese", "Portugal"),
        ("nl", "Dutch", "Netherlands"),
        ("sv", "Swedish", "Sweden"),
        ("da", "Danish", "Denmark"),
    ]
    return [
        {
            "id": f"demo-language-{index + 1:03d}",
            "code": catalogue[index % len(catalogue)][0],
            "name": f"{catalogue[index % len(catalogue)][1]} {index + 1:02d}",
            "country": catalogue[index % len(catalogue)][2],
        }
        for index in range(COUNT)
    ]


def seed_mongodb(client: MongoClient, user_records: list[dict[str, Any]]) -> None:
    database = client[MONGO_DATABASE]
    user_ids = [str(user["id"]) for user in user_records]
    text_records = [
        {
            "_id": f"demo-text-{index + 1:03d}",
            "title": f"Demo writing sample {index + 1:03d}",
            "description": f"Synthetic writing sample for demo user {index + 1:03d}.",
            "content": (
                f"This is synthetic writing sample {index + 1}. "
                "It demonstrates clear sentence structure, vocabulary, and revision."
            ),
            "creatorId": user_ids[index],
            "date": NOW - timedelta(days=index),
        }
        for index in range(COUNT)
    ]
    sentiment_names = [
        "confident", "curious", "optimistic", "reflective", "formal",
        "friendly", "analytical", "persuasive", "calm", "enthusiastic",
    ]
    sentiment_records = [
        {
            "_id": f"demo-sentiment-{index + 1:03d}",
            "name": f"{sentiment_names[index % len(sentiment_names)]}-{index + 1:03d}",
            "description": (
                f"A synthetic sentiment label describing a {sentiment_names[index % len(sentiment_names)]} "
                "tone in written communication."
            ),
            "name_key": f"{sentiment_names[index % len(sentiment_names)]}-{index + 1:03d}",
        }
        for index in range(COUNT)
    ]
    grammar_levels = ["beginner", "medium", "advanced", "pro"]
    grammar_records = [
        {
            "_id": f"demo-grammar-rule-{index + 1:03d}",
            "title": f"Demo grammar rule {index + 1:03d}",
            "description": (
                f"Use rule {index + 1} to improve sentence clarity. "
                "Check agreement, punctuation, and the relationship between clauses."
            ),
            "level": grammar_levels[index % len(grammar_levels)],
            "createdAt": NOW - timedelta(days=COUNT - index),
            "updatedAt": NOW - timedelta(days=index),
        }
        for index in range(COUNT)
    ]
    collections: dict[str, list[dict[str, Any]]] = {
        MONGO_TEXT_COLLECTION: text_records,
        "drafts": [
            {
                "_id": f"demo-draft-{index + 1:03d}",
                "creatorId": user_ids[index],
                "content": f"Working draft {index + 1}: revise this paragraph for clarity and flow.",
                "date": NOW - timedelta(hours=index),
            }
            for index in range(COUNT)
        ],
        "mistakes": [
            {
                "_id": f"demo-mistake-{index + 1:03d}",
                "idcreator": user_ids[index],
                "idtext": text_records[index]["_id"],
                "correction_description": (
                    f"Demo correction {index + 1}: review subject-verb agreement and punctuation."
                ),
            }
            for index in range(COUNT)
        ],
        "sentiments": sentiment_records,
        "predictions": [
            {
                "_id": f"demo-prediction-{index + 1:03d}",
                "idCreator": user_ids[index],
                "textId": text_records[index]["_id"],
                "sentimentIds": [
                    sentiment_records[index]["_id"],
                    sentiment_records[(index + 1) % COUNT]["_id"],
                ],
            }
            for index in range(COUNT)
        ],
        "grammar_rules": grammar_records,
        "emotion_analyses": [
            {
                "_id": f"demo-emotion-analysis-{index + 1:03d}",
                "recordType": "emotion_analysis",
                "idCreator": user_ids[index],
                "textId": text_records[index]["_id"],
                "originalContent": text_records[index]["content"],
                "correctedContent": text_records[index]["content"],
                "usedCorrectedContent": False,
                "modelId": "demo-emotion-model-v1",
                "predictions": [{"label": "neutral", "score": 0.75}],
                "allScores": [{"label": "neutral", "score": 0.75}],
                "agentUsed": False,
                "agentConclusion": "Synthetic demo analysis; no model inference was run.",
                "date": NOW - timedelta(minutes=index),
            }
            for index in range(COUNT)
        ],
        "grammar_rag_jobs": [
            {
                "_id": f"demo-grammar-rag-job-{index + 1:03d}",
                "filename": f"demo-grammar-reference-{index + 1:03d}.txt",
                "content_type": "text/plain",
                "status": "completed",
                "progress": 100,
                "current_step": "Demo seed completed",
                "created_at": NOW - timedelta(days=index),
                "updated_at": NOW - timedelta(days=index),
                "error": None,
                "options": {
                    "chunk_size": 900,
                    "chunk_overlap": 120,
                    "top_k": 12,
                    "rerank_top_n": 8,
                    "use_reranking": True,
                    "retrieval_mode": "hybrid",
                    "language": "en",
                },
                "rules": [],
                "warnings": [],
                "cancelled": False,
            }
            for index in range(COUNT)
        ],
    }
    for collection_name, documents in collections.items():
        collection = database[collection_name]
        collection.bulk_write(
            [
                ReplaceOne({"_id": document["_id"]}, document, upsert=True)
                for document in documents
            ],
            ordered=False,
        )
        print(f"MongoDB {collection_name}: {len(documents)} records")

    performance_collection = client[PERFORMANCE_MONGODB_DATABASE]["performance_events"]
    performance_documents = [
        {
            "_id": f"demo-performance-event-{index + 1:03d}",
            "operation": f"demo.operation.{index + 1:03d}",
            "durationMs": 35 + (index * 7),
            "recordedAt": NOW - timedelta(minutes=index),
        }
        for index in range(COUNT)
    ]
    performance_collection.bulk_write(
        [
            ReplaceOne({"_id": document["_id"]}, document, upsert=True)
            for document in performance_documents
        ],
        ordered=False,
    )
    print(f"MongoDB {PERFORMANCE_MONGODB_DATABASE}.performance_events: {COUNT} records")


def seed_elasticsearch(client: Elasticsearch, user_records: list[dict[str, Any]]) -> None:
    language_records = languages()
    language_terms = [
        {
            "id": f"demo-language-term-{index + 1:03d}",
            "languageId": language_records[index]["id"],
            "synonym": [f"sample-{index + 1}", f"example-{index + 1}"],
            "examples": [f"Use sample {index + 1} in a complete sentence."],
            "meaning": f"A synthetic terminology entry for language {language_records[index]['name']}.",
        }
        for index in range(COUNT)
    ]
    language_documents = [
        {
            "id": f"demo-language-document-{index + 1:03d}",
            "documentId": f"demo-language-document-{index + 1:03d}",
            "languageId": language_records[index]["id"],
            "title": f"Demo language reference {index + 1:03d}",
            "source": "synthetic://ai-writing/demo-language-reference",
            "chunk": 0,
            "content": (
                f"Reference passage {index + 1} for {language_records[index]['name']}. "
                "This sample supports language-aware retrieval and terminology demonstrations."
            ),
        }
        for index in range(COUNT)
    ]
    translations = [
        {
            "id": f"demo-translation-{index + 1:03d}",
            "userId": str(user_records[index]["id"]),
            "sourceLanguageId": language_records[index]["id"],
            "targetLanguageId": language_records[(index + 1) % COUNT]["id"],
            "sourceText": f"Demo source sentence {index + 1}.",
            "translatedText": f"Translated demo sentence {index + 1}.",
            "notes": ["synthetic demo record"],
            "createdAt": (NOW - timedelta(hours=index)).isoformat(),
        }
        for index in range(COUNT)
    ]
    conversations = [
        {
            "id": f"demo-conversation-{index + 1:03d}",
            "textId": f"demo-text-{index + 1:03d}",
            "creatorId": str(user_records[index]["id"]),
            "content": (
                f"Conversation note {index + 1}: improve the introduction and make the conclusion concise."
            ),
            "date": NOW - timedelta(days=index),
            "updatedAt": NOW - timedelta(days=index),
        }
        for index in range(COUNT)
    ]
    datasets = [
        ("languages", language_records, "id"),
        ("language-terms", language_terms, "id"),
        ("language-texts", language_documents, "id"),
        ("language-translations", translations, "id"),
        (CONVERSATIONS_INDEX, conversations, "id"),
    ]
    for index_name, documents, id_field in datasets:
        actions = [
            {
                "_op_type": "index",
                "_index": index_name,
                "_id": document[id_field],
                "_source": document,
            }
            for document in documents
        ]
        helpers.bulk(client, actions, refresh="wait_for")
        print(f"Elasticsearch {index_name}: {len(documents)} records")


def main() -> None:
    require_password_hash()
    user_records = users()
    seed_postgres(user_records)

    mongo = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
    elasticsearch = Elasticsearch(ELASTICSEARCH_URL, request_timeout=30)
    try:
        mongo.admin.command("ping")
        if not elasticsearch.ping():
            raise RuntimeError("Elasticsearch health check failed")
        seed_mongodb(mongo, user_records)
        seed_elasticsearch(elasticsearch, user_records)
    finally:
        mongo.close()
        elasticsearch.close()

    print("Demo seed complete: 60 linked records per seeded entity family.")


if __name__ == "__main__":
    main()
