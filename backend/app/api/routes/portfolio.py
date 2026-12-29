from fastapi import APIRouter

from app.data.portfolio_projects import PORTFOLIO_PROJECTS


router = APIRouter(
    prefix="/api/portfolio",
    tags=["Portfolio"],
)


@router.get("/projects")
def get_portfolio_projects():
    return list(PORTFOLIO_PROJECTS.keys())