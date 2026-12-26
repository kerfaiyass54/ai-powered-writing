from datetime import datetime, timezone
from enum import StrEnum
from pydantic import BaseModel, Field, field_validator
from typing import Any

class Category(StrEnum):
    PRIVATE_DATA = "private_data"
    NUDITY = "nudity"
    SEXUAL_CONTENT = "sexual_content"
    PROFANITY = "profanity"
    VIOLENCE = "violence"
    HATE = "hate"
    SELF_HARM = "self_harm"
    SPAM = "spam"

class PolicyCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    category: Category
    description: str = Field(default="", max_length=500)
    pattern: str = Field(min_length=1, max_length=500)
    severity: int = Field(default=3, ge=1, le=5)
    enabled: bool = True
    action: str = Field(default="block", pattern="^(block|review|allow)$")

    @field_validator("pattern")
    @classmethod
    def validate_regex(cls, value: str) -> str:
        import re
        try:
            re.compile(value, re.IGNORECASE)
        except re.error as exc:
            raise ValueError("pattern must be a valid regular expression") from exc
        return value

class PolicyUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    category: Category | None = None
    description: str | None = Field(default=None, max_length=500)
    pattern: str | None = Field(default=None, min_length=1, max_length=500)
    severity: int | None = Field(default=None, ge=1, le=5)
    enabled: bool | None = None
    action: str | None = Field(default=None, pattern="^(block|review|allow)$")

class ModerationRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    conversation_id: str | None = Field(default=None, max_length=128)
    user_id: str | None = Field(default=None, max_length=128)
    metadata: dict[str, Any] = Field(default_factory=dict)

class FeedbackRequest(BaseModel):
    request_id: str
    correct: bool
    corrected_categories: list[Category] = Field(default_factory=list)
    note: str | None = Field(default=None, max_length=500)

def utcnow() -> datetime:
    return datetime.now(timezone.utc)
