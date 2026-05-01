import re

from sqlalchemy import select

from app.models import Organization


def slugify(name: str) -> str:
    s = name.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s[:60] or "org"


def unique_org_slug(db_session, base: str) -> str:
    slug = base
    n = 0
    while True:
        cand = slug if n == 0 else f"{slug}-{n}"
        exists = db_session.scalar(select(Organization.id).where(Organization.slug == cand))
        if exists is None:
            return cand
        n += 1
