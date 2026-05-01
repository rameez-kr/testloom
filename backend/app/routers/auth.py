from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import CurrentContext, get_current_user, get_token_payload
from app.models import Organization, OrgRole, User, UserOrganization
from app.schemas import AuthUserOut, LoginIn, OrgOut, RegisterIn, TokenOut
from app.security import create_access_token, hash_password, verify_password
from app.util.slug import slugify, unique_org_slug

router = APIRouter()


@router.post("/register", response_model=TokenOut)
def register(body: RegisterIn, db: Session = Depends(get_db)) -> TokenOut:
    existing = db.scalar(select(User).where(User.email == body.email))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )
    slug = unique_org_slug(db, slugify(body.org_name))
    org = Organization(name=body.org_name, slug=slug)
    db.add(org)
    db.flush()

    user = User(
        email=str(body.email),
        name=body.name,
        password_hash=hash_password(body.password),
    )
    db.add(user)
    db.flush()

    db.add(
        UserOrganization(
            user_id=user.id,
            organization_id=org.id,
            role=OrgRole.owner,
        )
    )
    db.commit()
    db.refresh(user)
    db.refresh(org)

    token = create_access_token(subject=user.id, org_id=org.id)
    return TokenOut(
        access_token=token,
        user=AuthUserOut.model_validate(user),
        organization=OrgOut.model_validate(org),
    )


@router.post("/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = Depends(get_db)) -> TokenOut:
    user = db.scalar(select(User).where(User.email == body.email))
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    row = db.scalar(
        select(UserOrganization)
        .where(UserOrganization.user_id == user.id)
        .order_by(UserOrganization.id)
        .limit(1)
    )
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User has no organization membership",
        )
    org = db.get(Organization, row.organization_id)
    if org is None:
        raise HTTPException(status_code=500, detail="Organization missing")

    token = create_access_token(subject=user.id, org_id=org.id)
    return TokenOut(
        access_token=token,
        user=AuthUserOut.model_validate(user),
        organization=OrgOut.model_validate(org),
    )


@router.get("/me", response_model=dict)
def me(
    ctx: CurrentContext,
    payload: Annotated[dict[str, str], Depends(get_token_payload)],
) -> dict:
    user, org = ctx
    return {
        "user": AuthUserOut.model_validate(user).model_dump(),
        "organization": OrgOut.model_validate(org).model_dump(),
        "token": {"sub": payload["user_id"], "org_id": payload["org_id"]},
    }


@router.get("/me/user", response_model=AuthUserOut)
def me_user(user: Annotated[User, Depends(get_current_user)]) -> AuthUserOut:
    return AuthUserOut.model_validate(user)
