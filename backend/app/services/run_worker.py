import random
import threading
import time

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import RunStatus, TestRun
from app.util.time import utcnow


def finalize_run_async(run_id: str) -> None:
    def _run() -> None:
        time.sleep(1.5)
        db = SessionLocal()
        try:
            _finalize_sync(db, run_id)
        finally:
            db.close()

    threading.Thread(target=_run, daemon=True).start()


def _finalize_sync(db: Session, run_id: str) -> None:
    run = db.get(TestRun, run_id)
    if run is None:
        return
    if run.status in (RunStatus.cancelled,):
        return
    run.status = RunStatus.running
    run.started_at = utcnow()
    db.commit()
    time.sleep(1.0)
    run = db.get(TestRun, run_id)
    if run is None:
        return
    ok = random.random() > 0.15
    run.status = RunStatus.passed if ok else RunStatus.failed
    run.finished_at = utcnow()
    if ok:
        run.passed = random.randint(3, 8)
        run.failed = 0
    else:
        run.passed = random.randint(0, 4)
        run.failed = random.randint(1, 3)
    if run.started_at and run.finished_at:
        run.duration_ms = int((run.finished_at - run.started_at).total_seconds() * 1000)
    db.commit()
