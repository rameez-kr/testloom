import secrets
from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import CurrentContext
from app.models import RunnerAgent
from app.schemas import RunnerOut, RunnerRegisterIn, RunnerRegisterOut
from app.security import hash_password

router = APIRouter()


@router.get("", response_model=list[RunnerOut])
def list_runners(
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> list[RunnerAgent]:
    _, org = ctx
    return list(
        db.scalars(
            select(RunnerAgent)
            .where(RunnerAgent.organization_id == org.id)
            .order_by(RunnerAgent.created_at.desc())
        ).all()
    )


@router.post("/register", response_model=RunnerRegisterOut, status_code=status.HTTP_201_CREATED)
def register_runner(
    body: RunnerRegisterIn,
    ctx: CurrentContext,
    db: Annotated[Session, Depends(get_db)],
) -> RunnerRegisterOut:
    _, org = ctx
    install_token = secrets.token_urlsafe(32)
    agent = RunnerAgent(
        organization_id=org.id,
        name=body.name,
        token_hash=hash_password(install_token),
    )
    db.add(agent)
    db.commit()
    db.refresh(agent)
    return RunnerRegisterOut(
        id=agent.id,
        name=agent.name,
        install_token=install_token,
    )
