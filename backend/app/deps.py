from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Organization, User, UserOrganization
from app.security import parse_token_org_id, parse_token_sub

bearer = HTTPBearer(auto_error=False)


def get_token_payload(
    cred: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> dict[str, str]:
    if cred is None or cred.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    try:
        user_id = parse_token_sub(cred.credentials)
        org_id = parse_token_org_id(cred.credentials)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        ) from None
    return {"user_id": user_id, "org_id": org_id}


def get_current_user(
    db: Annotated[Session, Depends(get_db)],
    payload: Annotated[dict[str, str], Depends(get_token_payload)],
) -> User:
    user = db.get(User, payload["user_id"])
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def get_current_org_id(
    payload: Annotated[dict[str, str], Depends(get_token_payload)],
) -> str:
    return payload["org_id"]


def require_org_member(
    db: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
    org_id: Annotated[str, Depends(get_current_org_id)],
) -> tuple[User, Organization]:
    org = db.get(Organization, org_id)
    if org is None:
        raise HTTPException(status_code=404, detail="Organization not found")
    row = db.scalar(
        select(UserOrganization).where(
            UserOrganization.user_id == user.id,
            UserOrganization.organization_id == org_id,
        )
    )
    if row is None:
        raise HTTPException(status_code=403, detail="Not a member of this organization")
    return user, org


CurrentContext = Annotated[tuple[User, Organization], Depends(require_org_member)]
