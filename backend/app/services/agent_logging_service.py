from sqlalchemy.orm import Session

from app.db.models import AgentExecutionLog


def log_agent_event(
    db: Session,
    execution_id: int,
    event: str,
    message: str,
    level: str = "INFO",
    details: dict | None = None,
):
    log = AgentExecutionLog(
        execution_id=execution_id,
        level=level,
        event=event,
        message=message,
        details=details,
    )

    db.add(log)
    db.commit()
    db.refresh(log)

    return log