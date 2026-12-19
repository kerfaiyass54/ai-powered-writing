from pydantic import BaseModel, ConfigDict, Field
class PredictionEntity(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    id_creator: str = Field(alias="idCreator", min_length=1, max_length=128)
    text_id: str = Field(alias="textId", min_length=1, max_length=128)
    sentiment_ids: list[str] = Field(alias="sentimentIds", min_length=1, max_length=50)
