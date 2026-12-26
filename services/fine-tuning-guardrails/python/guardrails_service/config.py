from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_database: str = "ai_writing"
    kafka_bootstrap_servers: str = "localhost:9092"
    kafka_request_topic: str = "guardrails.moderation.request"
    kafka_decision_topic: str = "guardrails.moderation.decision"
    kafka_group_id: str = "guardrails-moderation-v1"
    admin_token: str = ""
    moderation_timeout_seconds: int = 20
    store_redacted_samples: bool = True

settings = Settings()
