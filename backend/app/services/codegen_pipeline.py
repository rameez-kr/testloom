"""Import → Playwright codegen orchestration (DB updates, script persistence)."""

from __future__ import annotations

import json
from typing import Any

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.domain.script_paths import GENERATED_PATH_LIKE, GENERATED_PREFIX
from app.models import (
    CodegenJob,
    CodegenJobStatus,
    ImportJob,
    ImportJobStatus,
    ScriptFile,
    ScriptSource,
)
from app.schemas import CodegenJobOut, CodegenStartOut
from app.services.codegen_defaults import default_codegen_steps
from app.services.codegen_from_import import build_playwright_files_from_cases, codegen_steps_json
from app.util.time import utcnow


def latest_completed_import_with_cases(
    db: Session,
    project_id: str,
) -> ImportJob | None:
    return db.scalar(
        select(ImportJob)
        .where(
            ImportJob.project_id == project_id,
            ImportJob.status == ImportJobStatus.completed,
            ImportJob.parsed_cases_json.isnot(None),
        )
        .order_by(ImportJob.created_at.desc())
        .limit(1)
    )


def parse_stored_cases(parsed_json: str | None) -> tuple[list[dict[str, Any]], str | None]:
    """Returns (cases, user_error_message). On success, error is None."""
    if not parsed_json or not parsed_json.strip():
        return [], "No import data on record. Upload your spreadsheet again."
    try:
        data = json.loads(parsed_json)
    except json.JSONDecodeError:
        return [], "Stored import data is invalid. Re-upload your spreadsheet."
    if not isinstance(data, list):
        return [], "Stored import data has an unexpected shape. Re-upload your spreadsheet."
    if not data:
        return [], "Import contained no test cases. Check your Excel rows."
    return data, None


def fail_codegen_job(
    db: Session,
    job: CodegenJob,
    error_message: str,
    *,
    response_message: str = "Codegen failed.",
    use_placeholder_steps: bool = True,
) -> CodegenStartOut:
    job.status = CodegenJobStatus.failed
    job.error_message = error_message
    job.steps_json = default_codegen_steps() if use_placeholder_steps else job.steps_json
    job.finished_at = utcnow()
    db.commit()
    db.refresh(job)
    return CodegenStartOut(
        job=CodegenJobOut.model_validate(job),
        message=response_message,
    )


def persist_generated_scripts(
    db: Session,
    project_id: str,
    files: dict[str, str],
) -> None:
    """Replace generated-prefix scripts; caller commits."""
    db.execute(
        delete(ScriptFile).where(
            ScriptFile.project_id == project_id,
            ScriptFile.path.like(GENERATED_PATH_LIKE),
        )
    )
    for path, content in sorted(files.items()):
        if not path.startswith(GENERATED_PREFIX):
            continue
        db.add(
            ScriptFile(
                project_id=project_id,
                path=path,
                content=content,
                source=ScriptSource.template,
            )
        )


def run_codegen_from_latest_import(
    db: Session,
    job: CodegenJob,
    project_id: str,
    target_url: str,
) -> CodegenStartOut:
    """Mutates `job` and DB. Assumes `job` is already persisted with status running."""
    imp = latest_completed_import_with_cases(db, project_id)

    if not imp or not imp.parsed_cases_json or not imp.parsed_cases_json.strip():
        return fail_codegen_job(
            db,
            job,
            (
                "No successful Excel import found. Upload a .xlsx on the Import tab first "
                "(must include a Title column and at least one data row)."
            ),
            response_message="Codegen could not run without import data.",
        )

    cases, err_msg = parse_stored_cases(imp.parsed_cases_json)
    if err_msg:
        return fail_codegen_job(db, job, err_msg)

    files = build_playwright_files_from_cases(target_url, cases)
    if not files:
        return fail_codegen_job(
            db,
            job,
            "No Playwright files were generated from the import.",
        )

    persist_generated_scripts(db, project_id, files)

    job.status = CodegenJobStatus.completed
    job.steps_json = codegen_steps_json(len(cases), len(files))
    job.error_message = None
    job.finished_at = utcnow()
    db.commit()
    db.refresh(job)
    return CodegenStartOut(
        job=CodegenJobOut.model_validate(job),
        message=f"Generated {len(files)} script file(s) from {len(cases)} case(s).",
    )
