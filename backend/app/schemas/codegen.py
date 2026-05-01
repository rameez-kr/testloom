from datetime import datetime

from pydantic import BaseModel


class CodegenJobOut(BaseModel):
    id: str
    project_id: str
    status: str
    steps_json: str | None
    error_message: str | None
    created_at: datetime
    finished_at: datetime | None

    model_config = {"from_attributes": True}


class CodegenStartOut(BaseModel):
    job: CodegenJobOut
    message: str = "Codegen job started"
