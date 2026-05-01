from collections.abc import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings


class Base(DeclarativeBase):
    pass


connect_args = (
    {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
)

engine = create_engine(
    settings.database_url,
    connect_args=connect_args,
    echo=settings.debug,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def apply_sqlite_migrations() -> None:
    """Lightweight ALTERs for existing SQLite files (create_all does not add columns)."""
    if not settings.database_url.startswith("sqlite"):
        return
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE import_jobs ADD COLUMN parsed_cases_json TEXT"))
            conn.commit()
        except Exception:
            conn.rollback()


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
