from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class RunCreate(BaseModel):
    runner_type: Literal["hosted-azure", "self-hosted"]
    label: str = ""
    notes: str | None = None


class RunOut(BaseModel):
    id: str
    project_id: str
    status: str
    runner_type: str
    label: str
    notes: str | None
    started_at: datetime | None
    finished_at: datetime | None
    passed: int
    failed: int
    duration_ms: int | None
    created_at: datetime

    model_config = {"from_attributes": True}
