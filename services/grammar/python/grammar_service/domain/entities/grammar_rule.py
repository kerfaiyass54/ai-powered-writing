from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

RuleLevel = Literal["beginner", "medium", "advanced", "pro"]


class GrammarRule(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    title: str = Field(min_length=1, max_length=180)
    description: str = Field(min_length=1, max_length=3000)
    level: RuleLevel
    created_at: datetime = Field(alias="createdAt")
    updated_at: datetime = Field(alias="updatedAt")
