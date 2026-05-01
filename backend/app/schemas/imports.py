from datetime import datetime

from pydantic import BaseModel


class ImportJobOut(BaseModel):
    id: str
    project_id: str
    filename: str
    sheet_name: str | None
    status: str
    row_count: int | None
    error_message: str | None
    created_at: datetime

    model_config = {"from_attributes": True}
