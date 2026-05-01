import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient

from app.main import app

with TestClient(app) as c:
    r = c.post(
        "/v1/auth/login",
        json={"email": "you@company.com", "password": "demo-password"},
    )
    print("login", r.status_code)
    r.raise_for_status()
    d = r.json()
    pr = c.get(
        "/v1/projects",
        headers={"Authorization": f"Bearer {d['access_token']}"},
    )
    print("projects", pr.status_code, len(pr.json()))
