from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class TextEntity(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    title: str = Field(min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=2000)
    content: str = Field(min_length=1, max_length=200_000)
    creator_id: str = Field(alias="creatorId", min_length=1, max_length=128)
    date: datetime
