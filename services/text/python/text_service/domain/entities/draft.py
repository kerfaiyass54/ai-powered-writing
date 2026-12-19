from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class DraftEntity(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")
    id: str
    creator_id: str = Field(alias="creatorId", min_length=1, max_length=128)
    content: str = Field(min_length=1, max_length=200_000)
    date: datetime
