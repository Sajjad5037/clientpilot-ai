
from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import AgentExecution, AgentExecutionLog
from app.db.session import get_db

router = APIRouter()


@router.get("/runs")
def get_agent_runs(
    campaign_id: int | None = None,
    db: Session = Depends(get_db),
):
    query = select(AgentExecution)

    if campaign_id is not None:
        query = query.where(
            AgentExecution.campaign_id == campaign_id
        )

    executions = db.scalars(
        query.order_by(AgentExecution.started_at.desc())
    ).all()

    return [
        {
            "id": execution.id,
            "agent": execution.agent_name,
            "campaign_id": execution.campaign_id,
            "company_id": execution.company_id,
            "task": execution.task,
            "status": execution.status,
            "duration_seconds": execution.duration_seconds,
            "result_summary": execution.result_summary,
            "error_message": execution.error_message,
            "started_at": execution.started_at,
            "completed_at": execution.completed_at,
            "tool_calls": execution.tool_calls,
        }
        for execution in executions
    ]


@router.get("/overview")
def get_agent_overview(
    campaign_id: int | None = None,
    db: Session = Depends(get_db),
):
    total_query = select(func.count(AgentExecution.id))
    completed_query = select(func.count(AgentExecution.id)).where(
        AgentExecution.status == "Completed"
    )
    failed_query = select(func.count(AgentExecution.id)).where(
        AgentExecution.status == "Failed"
    )
    running_query = select(func.count(AgentExecution.id)).where(
        AgentExecution.status == "Running"
    )

    if campaign_id is not None:
        campaign_filter = AgentExecution.campaign_id == campaign_id

        total_query = total_query.where(campaign_filter)
        completed_query = completed_query.where(campaign_filter)
        failed_query = failed_query.where(campaign_filter)
        running_query = running_query.where(campaign_filter)

    total_runs = db.scalar(total_query) or 0
    completed_runs = db.scalar(completed_query) or 0
    failed_runs = db.scalar(failed_query) or 0
    running_runs = db.scalar(running_query) or 0

    return {
        "total_runs": total_runs,
        "completed_runs": completed_runs,
        "failed_runs": failed_runs,
        "running_runs": running_runs,
    }


@router.get("/runs/{execution_id}/logs")
def get_execution_logs(
    execution_id: int,
    db: Session = Depends(get_db),
):
    logs = db.scalars(
        select(AgentExecutionLog)
        .where(AgentExecutionLog.execution_id == execution_id)
        .order_by(AgentExecutionLog.created_at.asc())
    ).all()

    return [
        {
            "id": log.id,
            "execution_id": log.execution_id,
            "level": log.level,
            "event": log.event,
            "message": log.message,
            "details": log.details,
            "created_at": log.created_at,
        }
        for log in logs
    ]
