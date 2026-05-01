from datetime import datetime

from pydantic import BaseModel, Field


class RunnerRegisterIn(BaseModel):
    name: str = Field(default="agent", max_length=255)


class RunnerRegisterOut(BaseModel):
    id: str
    name: str
    install_token: str


class RunnerOut(BaseModel):
    id: str
    name: str
    last_heartbeat_at: datetime | None
    version: str | None
    created_at: datetime

    model_config = {"from_attributes": True}
