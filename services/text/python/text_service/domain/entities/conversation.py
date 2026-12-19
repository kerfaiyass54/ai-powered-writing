from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ConversationEntity(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    text_id: str = Field(alias="textId", min_length=1, max_length=128)
    creator_id: str = Field(alias="creatorId", min_length=1, max_length=128)
    content: str = Field(min_length=1, max_length=200_000)
    date: datetime
    updated_at: datetime = Field(alias="updatedAt")
