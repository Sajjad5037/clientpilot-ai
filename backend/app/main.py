from fastapi import FastAPI
from app.core.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for the ClientPilot AI platform",
    version=settings.APP_VERSION,
)


@app.get("/")
def root():
    return {
        "message": "Welcome to ClientPilot AI API",
        "status": "running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "environment": settings.ENVIRONMENT,
    }