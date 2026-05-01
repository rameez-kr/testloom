from fastapi import APIRouter

from app.routers import auth, projects, runners

api_v1 = APIRouter(prefix="/v1")
api_v1.include_router(auth.router, prefix="/auth", tags=["auth"])
api_v1.include_router(projects.router, prefix="/projects", tags=["projects"])
api_v1.include_router(runners.router, prefix="/runners", tags=["runners"])
