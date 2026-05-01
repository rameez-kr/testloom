from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import (
    CodegenJob,
    ImportJob,
    Project,
    ScriptFile,
    TestRun,
)
from app.schemas.projects import ProjectSummaryOut


def require_project(db: Session, org_id: str, project_id: str) -> Project:
    project = db.get(Project, project_id)
    if project is None or project.organization_id != org_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return project


def project_summary(db: Session, project: Project) -> ProjectSummaryOut:
    script_count = db.scalar(
        select(func.count()).select_from(ScriptFile).where(ScriptFile.project_id == project.id)
    )
    last_import_at = db.scalar(
        select(ImportJob.created_at)
        .where(ImportJob.project_id == project.id)
        .order_by(ImportJob.created_at.desc())
        .limit(1)
    )
    last_generation_at = db.scalar(
        select(CodegenJob.finished_at)
        .where(CodegenJob.project_id == project.id)
        .where(CodegenJob.finished_at.is_not(None))
        .order_by(CodegenJob.finished_at.desc())
        .limit(1)
    )
    last_run = db.scalar(
        select(TestRun)
        .where(TestRun.project_id == project.id)
        .order_by(TestRun.created_at.desc())
        .limit(1)
    )
    last_run_status = last_run.status.value if last_run else None
    return ProjectSummaryOut(
        id=project.id,
        name=project.name,
        description=project.description,
        target_url=project.target_url,
        last_import_at=last_import_at,
        last_generation_at=last_generation_at,
        script_count=int(script_count or 0),
        last_run_status=last_run_status,
    )
