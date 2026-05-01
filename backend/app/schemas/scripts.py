from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class ScriptFileOut(BaseModel):
    id: str
    path: str
    content: str
    source: str
    updated_at: datetime

    model_config = {"from_attributes": True}


class ScriptFileUpdate(BaseModel):
    content: str
    source: Literal["template", "llm", "manual"] | None = None


class ScriptFileCreate(BaseModel):
    path: str = Field(min_length=1, max_length=1024)
    content: str = ""
    source: Literal["template", "llm", "manual"] = "manual"
