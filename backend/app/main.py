from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes.outreach import router as outreach_router
from app.core.config import settings
from app.api.routes.portfolio import router as portfolio_router
from app.api.routes.campaigns import router as campaigns_router
from app.api.routes.discovery import router as discovery_router
from app.api.routes.agent_activity import router as agent_activity_router
from app.api.routes.research import router as research_router
from app.api.routes.opportunity import router as opportunity_router
from app.api.routes.qualification import router as qualification_router
from app.api.routes.contact_discovery import (
    router as contact_discovery_router,
)
from app.core.auth import verify_clientpilot_session
from app.api.routes.auth import router as auth_router

from app.api.routes.gmail import router as gmail_router
from app.api.routes.contacts import router as contacts_router
app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for the ClientPilot AI platform",
    version=settings.APP_VERSION,
)
app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["Authentication"],
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://clientpilot-ai-eta.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    gmail_router,
    prefix="/api/gmail",
    tags=["Gmail"],
)
app.include_router(
    outreach_router,
    prefix="/api/outreach",
    tags=["Outreach Agent"],
    dependencies=[Depends(verify_clientpilot_session)],
)
app.include_router(
    portfolio_router,
    dependencies=[Depends(verify_clientpilot_session)],
)
app.include_router(
    campaigns_router,
    dependencies=[Depends(verify_clientpilot_session)],
)
app.include_router(
    research_router,
    prefix="/api/research",
    tags=["Company Research"],
    dependencies=[Depends(verify_clientpilot_session)],
)
app.include_router(
    contacts_router,
    prefix="/api/contacts",
    tags=["Contacts"],
    dependencies=[Depends(verify_clientpilot_session)],
)
app.include_router(
    discovery_router,
    prefix="/api/campaigns",
    tags=["Company Discovery"],
    dependencies=[Depends(verify_clientpilot_session)],
)

app.include_router(
    agent_activity_router,
    prefix="/api/agent-activity",
    tags=["Agent Activity"],
    dependencies=[Depends(verify_clientpilot_session)],
)
app.include_router(
    opportunity_router,
    prefix="/api/opportunities",
    tags=["Gem Kids Opportunity Analysis"],
    dependencies=[Depends(verify_clientpilot_session)],
)
app.include_router(
    qualification_router,
    prefix="/api/qualification",
    tags=["Company Qualification"],
    dependencies=[Depends(verify_clientpilot_session)],
)
app.include_router(
    contact_discovery_router,
    prefix="/api/contact-discovery",
    tags=["Contact Discovery"],
    dependencies=[Depends(verify_clientpilot_session)],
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
