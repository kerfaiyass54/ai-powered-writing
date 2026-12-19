from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore", case_sensitive=False)
    service_name: str = "text-service"
    environment: str = "development"
    api_v1_prefix: str = "/api/v1"
    cors_origins: str = "http://localhost:4200"
    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_database: str = "ai_writing"
    mongodb_text_collection: str = "texts"
    elasticsearch_url: str = "http://localhost:9200"
    elasticsearch_conversations_index: str = "text-conversations"
    kafka_bootstrap_servers: str = "localhost:9092"
    kafka_correction_request_topic: str = "text.correction.request"
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    openai_chat_completions_url: str = "https://api.openai.com/v1/chat/completions"


@lru_cache
def get_settings() -> Settings:
    return Settings()
