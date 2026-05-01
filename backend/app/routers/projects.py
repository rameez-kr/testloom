from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import case, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import CurrentContext
from app.domain.script_paths import GENERATED_PATH_LIKE
from app.models import (
    CodegenJob,
    CodegenJobStatus,
    ImportJob,
    ImportJobStatus,
    Project,
    RunStatus,
    ScriptFile,
    ScriptSource,
    TestRun,
)
from app.schemas import (
    CodegenJobOut,
    CodegenStartOut,
    EnvironmentOut,
    EnvironmentUpdate,
    ImportJobOut,
    ProjectCreate,
    ProjectOut,
    ProjectSummaryOut,
    ProjectUpdate,
    RunCreate,
    RunOut,
    ScriptFileCreate,
    ScriptFileOut,
    ScriptFileUpdate,
)
from app.services.codegen_pipeline import run_codegen_from_latest_import
from app.services.excel_import import cases_to_json, parse_test_cases_xlsx
from app.services.project_service import project_summary, require_project
from app.services.run_worker import finalize_run_async
from app.util.time import utcnow

router = APIRouter()


@router.get("", response_model=list[ProjectSummaryOut])
def list_projects(
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> list[ProjectSummaryOut]:
    _, org = ctx
    projects = db.scalars(
        select(Project).where(Project.organization_id == org.id).order_by(Project.created_at.desc())
    ).all()
    return [project_summary(db, p) for p in projects]


@router.post("", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(
    body: ProjectCreate,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> Project:
    _, org = ctx
    p = Project(
        organization_id=org.id,
        name=body.name,
        description=body.description,
        target_url=body.target_url,
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return p


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> Project:
    _, org = ctx
    return require_project(db, org.id, project_id)


@router.patch("/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: str,
    body: ProjectUpdate,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> Project:
    _, org = ctx
    p = require_project(db, org.id, project_id)
    if body.name is not None:
        p.name = body.name
    if body.description is not None:
        p.description = body.description
    if body.target_url is not None:
        p.target_url = body.target_url
    p.updated_at = utcnow()
    db.commit()
    db.refresh(p)
    return p


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> None:
    _, org = ctx
    p = require_project(db, org.id, project_id)
    db.delete(p)
    db.commit()


@router.get("/{project_id}/environment", response_model=EnvironmentOut)
def get_environment(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> EnvironmentOut:
    _, org = ctx
    p = require_project(db, org.id, project_id)
    return EnvironmentOut(
        project_id=p.id,
        base_url=p.target_url,
        default_runner=p.default_runner,
        extra_headers_json=p.extra_headers_json,
        secrets_configured=p.secrets_configured,
    )


@router.patch("/{project_id}/environment", response_model=EnvironmentOut)
def patch_environment(
    project_id: str,
    body: EnvironmentUpdate,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> EnvironmentOut:
    _, org = ctx
    p = require_project(db, org.id, project_id)
    if body.base_url is not None:
        p.target_url = body.base_url
    if body.default_runner is not None:
        if body.default_runner not in ("hosted-azure", "self-hosted"):
            raise HTTPException(status_code=400, detail="Invalid default_runner")
        p.default_runner = body.default_runner
    if body.extra_headers_json is not None:
        p.extra_headers_json = body.extra_headers_json
    if body.secrets_configured is not None:
        p.secrets_configured = body.secrets_configured
    p.updated_at = utcnow()
    db.commit()
    db.refresh(p)
    return EnvironmentOut(
        project_id=p.id,
        base_url=p.target_url,
        default_runner=p.default_runner,
        extra_headers_json=p.extra_headers_json,
        secrets_configured=p.secrets_configured,
    )


@router.get("/{project_id}/imports", response_model=list[ImportJobOut])
def list_imports(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> list[ImportJob]:
    _, org = ctx
    require_project(db, org.id, project_id)
    return list(
        db.scalars(
            select(ImportJob)
            .where(ImportJob.project_id == project_id)
            .order_by(ImportJob.created_at.desc())
        ).all()
    )


@router.post("/{project_id}/imports", response_model=ImportJobOut, status_code=status.HTTP_201_CREATED)
async def upload_import(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
    file: Annotated[UploadFile, File()],
    sheet_name: Annotated[str | None, Query()] = None,
) -> ImportJob:
    _, org = ctx
    require_project(db, org.id, project_id)
    filename = file.filename or "upload.xlsx"
    raw = await file.read()
    cases, parse_err = parse_test_cases_xlsx(raw, sheet_name)
    if parse_err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=parse_err)

    job = ImportJob(
        project_id=project_id,
        filename=filename,
        sheet_name=sheet_name,
        status=ImportJobStatus.completed,
        row_count=len(cases),
        parsed_cases_json=cases_to_json(cases),
        error_message=None,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.get("/{project_id}/codegen/jobs/latest", response_model=CodegenJobOut | None)
def latest_codegen_job(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> CodegenJob | None:
    _, org = ctx
    require_project(db, org.id, project_id)
    return db.scalar(
        select(CodegenJob)
        .where(CodegenJob.project_id == project_id)
        .order_by(CodegenJob.created_at.desc())
        .limit(1)
    )


@router.post("/{project_id}/codegen/jobs", response_model=CodegenStartOut, status_code=status.HTTP_201_CREATED)
def start_codegen_job(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> CodegenStartOut:
    _, org = ctx
    project = require_project(db, org.id, project_id)

    job = CodegenJob(
        project_id=project_id,
        status=CodegenJobStatus.running,
        steps_json=None,
        error_message=None,
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    return run_codegen_from_latest_import(db, job, project_id, project.target_url)


@router.get("/{project_id}/scripts", response_model=list[ScriptFileOut])
def list_scripts(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> list[ScriptFile]:
    _, org = ctx
    require_project(db, org.id, project_id)
    return list(
        db.scalars(
            select(ScriptFile)
            .where(ScriptFile.project_id == project_id)
            .order_by(
                case((ScriptFile.path.like(GENERATED_PATH_LIKE), 0), else_=1),
                ScriptFile.path,
            )
        ).all()
    )


@router.get("/{project_id}/scripts/resolve", response_model=ScriptFileOut)
def get_script_by_path(
    project_id: str,
    path: Annotated[str, Query(min_length=1)],
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> ScriptFile:
    _, org = ctx
    require_project(db, org.id, project_id)
    row = db.scalar(
        select(ScriptFile).where(ScriptFile.project_id == project_id, ScriptFile.path == path)
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Script not found")
    return row


@router.put("/{project_id}/scripts/resolve", response_model=ScriptFileOut)
def put_script_by_path(
    project_id: str,
    path: Annotated[str, Query(min_length=1)],
    body: ScriptFileUpdate,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> ScriptFile:
    _, org = ctx
    require_project(db, org.id, project_id)
    row = db.scalar(
        select(ScriptFile).where(ScriptFile.project_id == project_id, ScriptFile.path == path)
    )
    if row is None:
        row = ScriptFile(project_id=project_id, path=path, content=body.content)
        if body.source is not None:
            row.source = ScriptSource(body.source)
        db.add(row)
    else:
        row.content = body.content
        if body.source is not None:
            row.source = ScriptSource(body.source)
        row.updated_at = utcnow()
    db.commit()
    db.refresh(row)
    return row


@router.post("/{project_id}/scripts", response_model=ScriptFileOut, status_code=status.HTTP_201_CREATED)
def create_script(
    project_id: str,
    body: ScriptFileCreate,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> ScriptFile:
    _, org = ctx
    require_project(db, org.id, project_id)
    exists = db.scalar(
        select(ScriptFile).where(ScriptFile.project_id == project_id, ScriptFile.path == body.path)
    )
    if exists:
        raise HTTPException(status_code=409, detail="Script path already exists")
    row = ScriptFile(
        project_id=project_id,
        path=body.path,
        content=body.content,
        source=ScriptSource(body.source),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/{project_id}/runs", response_model=list[RunOut])
def list_runs(
    project_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> list[TestRun]:
    _, org = ctx
    require_project(db, org.id, project_id)
    return list(
        db.scalars(
            select(TestRun)
            .where(TestRun.project_id == project_id)
            .order_by(TestRun.created_at.desc())
        ).all()
    )


@router.post("/{project_id}/runs", response_model=RunOut, status_code=status.HTTP_201_CREATED)
def create_run(
    project_id: str,
    body: RunCreate,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> TestRun:
    _, org = ctx
    require_project(db, org.id, project_id)
    run = TestRun(
        project_id=project_id,
        status=RunStatus.queued,
        runner_type=body.runner_type,
        label=body.label,
        notes=body.notes,
    )
    db.add(run)
    db.commit()
    db.refresh(run)
    finalize_run_async(run.id)
    return run


@router.get("/{project_id}/runs/{run_id}", response_model=RunOut)
def get_run(
    project_id: str,
    run_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> TestRun:
    _, org = ctx
    require_project(db, org.id, project_id)
    run = db.get(TestRun, run_id)
    if run is None or run.project_id != project_id:
        raise HTTPException(status_code=404, detail="Run not found")
    return run


@router.post("/{project_id}/runs/{run_id}/cancel", response_model=RunOut)
def cancel_run(
    project_id: str,
    run_id: str,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> TestRun:
    _, org = ctx
    require_project(db, org.id, project_id)
    run = db.get(TestRun, run_id)
    if run is None or run.project_id != project_id:
        raise HTTPException(status_code=404, detail="Run not found")
    if run.status in (RunStatus.passed, RunStatus.failed, RunStatus.cancelled):
        return run
    run.status = RunStatus.cancelled
    run.finished_at = utcnow()
    db.commit()
    db.refresh(run)
    return run
