from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str = ""
    target_url: str = Field(min_length=1, max_length=2048)


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    target_url: str | None = Field(default=None, min_length=1, max_length=2048)


class ProjectOut(BaseModel):
    id: str
    organization_id: str
    name: str
    description: str
    target_url: str
    default_runner: str
    extra_headers_json: str | None
    secrets_configured: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ProjectSummaryOut(BaseModel):
    model_config = ConfigDict(populate_by_name=True, ser_json_by_alias=True)

    id: str
    name: str
    description: str
    target_url: str = Field(serialization_alias="targetUrl")
    last_import_at: datetime | None = Field(default=None, serialization_alias="lastImportAt")
    last_generation_at: datetime | None = Field(
        default=None,
        serialization_alias="lastGenerationAt",
    )
    script_count: int = Field(serialization_alias="scriptCount", default=0)
    last_run_status: str | None = Field(default=None, serialization_alias="lastRunStatus")


class EnvironmentOut(BaseModel):
    project_id: str
    base_url: str
    default_runner: str
    extra_headers_json: str | None
    secrets_configured: bool


class EnvironmentUpdate(BaseModel):
    base_url: str | None = Field(default=None, min_length=1, max_length=2048)
    default_runner: str | None = None
    extra_headers_json: str | None = None
    secrets_configured: bool | None = None
