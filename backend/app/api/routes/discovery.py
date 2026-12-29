
from datetime import datetime, timezone
from time import perf_counter

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.models import AgentExecution
from app.services.campaign_service import get_campaign_by_id
from app.services.discovery_service import (
    build_prospeo_filters,
    save_discovered_companies,
)
from app.services.prospeo_client import ProspeoClient
from app.services.agent_logging_service import log_agent_event

router = APIRouter()


def safe_log_event(
    db: Session,
    execution_id: int,
    event: str,
    message: str,
    details: dict | None = None,
    level: str = "INFO",
):
    """Save an execution log without allowing logging errors to stop discovery."""
    try:
        log_agent_event(
            db=db,
            execution_id=execution_id,
            event=event,
            message=message,
            details=details,
            level=level,
        )
    except Exception:
        db.rollback()


@router.post("/{campaign_id}/discover")
def discover_companies(
    campaign_id: int,
    page: int = Query(default=1, ge=1),
    dry_run: bool = True,
    db: Session = Depends(get_db),
):
    campaign = get_campaign_by_id(db, campaign_id)

    if not campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found",
        )

    execution = None
    execution_id = None
    start_time = None

    try:
        filters = build_prospeo_filters(campaign)

        # Dry runs do not create execution records.
        if not dry_run:
            execution = AgentExecution(
                agent_name="Company Discovery Agent",
                campaign_id=campaign_id,
                task="Discover companies matching campaign criteria",
                status="Running",
                page_number=page,
            )

            db.add(execution)
            db.commit()
            db.refresh(execution)

            execution_id = execution.id
            start_time = perf_counter()

            safe_log_event(
                db,
                execution_id,
                "EXECUTION_STARTED",
                "Company Discovery Agent execution started.",
                {
                    "campaign_id": campaign_id,
                    "campaign_name": campaign.name,
                },
            )

            safe_log_event(
                db,
                execution_id,
                "FILTERS_BUILT",
                "Discovery filters were successfully prepared.",
                {
                    "filter_groups": list(filters.keys()),
                },
            )

        safe_log_event(
            db,
            execution_id,
            "PROSPEO_REQUEST_STARTED",
            "Sending company search request to Prospeo.",
            {
                "page": page,
            },
        ) if execution_id is not None else None

        result = ProspeoClient().search_companies(
            filters=filters,
            page=page,
            dry_run=dry_run,
        )

        if dry_run:
            return {
                "campaign_id": campaign_id,
                "campaign_name": campaign.name,
                "dry_run": True,
                "filters": filters,
                "discovery_result": result,
            }

        if result.get("error"):
            raise RuntimeError("Prospeo company discovery failed")

        safe_log_event(
            db,
            execution_id,
            "PROSPEO_RESPONSE_RECEIVED",
            "Prospeo returned a response successfully.",
        )

        storage_result = save_discovered_companies(
            db=db,
            campaign_id=campaign_id,
            prospeo_result=result,
            execution_id=execution_id,
        )
        execution = db.get(AgentExecution, execution_id)

        execution.companies_received = storage_result["total_received"]
        execution.new_companies_saved = storage_result["new_companies_saved"]
        execution.new_campaign_links = storage_result["new_campaign_links"]

        safe_log_event(
            db,
            execution_id,
            "DATABASE_SAVE_COMPLETED",
            "Company discovery results were processed and saved.",
            {
                "total_received": storage_result["total_received"],
                "new_companies_saved": storage_result["new_companies_saved"],
                "new_campaign_links": storage_result["new_campaign_links"],
            },
        )



        execution.status = "Completed"
        execution.completed_at = datetime.now(timezone.utc)
        execution.duration_seconds = round(
            perf_counter() - start_time,
            2,
        )
        execution.result_summary = (
            f"Received {storage_result['total_received']} companies; "
            f"saved {storage_result['new_companies_saved']} new companies "
            f"and created {storage_result['new_campaign_links']} "
            f"campaign associations."
        )
        execution.tool_calls = [
            {
                "tool": "Prospeo API",
                "purpose": "Search companies",
                "status": "Success",
            }
        ]

        db.commit()

        safe_log_event(
            db,
            execution_id,
            "EXECUTION_COMPLETED",
            "Company Discovery Agent execution completed successfully.",
            {
                "duration_seconds": execution.duration_seconds,
                "total_received": storage_result["total_received"],
                "new_companies_saved": storage_result["new_companies_saved"],
                "new_campaign_links": storage_result["new_campaign_links"],
            },
        )

        return {
            "campaign_id": campaign_id,
            "campaign_name": campaign.name,
            "dry_run": False,
            "execution_id": execution.id,
            "execution_status": execution.status,
            "storage_result": storage_result,
        }

    except Exception as error:
        if execution_id is not None:
            db.rollback()

            execution = db.get(AgentExecution, execution_id)

            if execution:
                execution.status = "Failed"
                execution.completed_at = datetime.now(timezone.utc)

                execution.duration_seconds = (
                    round(perf_counter() - start_time, 2)
                    if start_time is not None
                    else None
                )

                execution.error_message = str(error)

                execution.tool_calls = [
                    {
                        "tool": "Prospeo API",
                        "purpose": "Search companies",
                        "status": "Failed",
                    }
                ]

                db.commit()

                safe_log_event(
                    db,
                    execution_id,
                    "EXECUTION_FAILED",
                    "Company Discovery Agent execution failed.",
                    {
                        "error": str(error),
                    },
                    level="ERROR",
                )

        if isinstance(error, (ValueError, RuntimeError)):
            raise HTTPException(
                status_code=400,
                detail=str(error),
            ) from error

        raise
