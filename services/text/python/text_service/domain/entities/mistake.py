from pydantic import BaseModel, ConfigDict, Field
class MistakeEntity(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    idcreator: str = Field(min_length=1, max_length=128)
    idtext: str = Field(min_length=1, max_length=128)
    correction_description: str = Field(alias="correction_description", min_length=1, max_length=4000)
