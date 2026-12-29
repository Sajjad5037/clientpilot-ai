
from urllib.parse import parse_qs, urlparse

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.db.models import GmailConnection
from app.services.gmail_service import (
    generate_authorization_url,
    consume_oauth_state,
    exchange_authorization_code,
    save_gmail_connection,
)


router = APIRouter()

OAUTH_STATE_COOKIE = "gmail_oauth_state"


@router.get("/connect")
def connect_gmail(
    db: Session = Depends(get_db),
):
    try:
        authorization_url = generate_authorization_url(
            db=db,
            redirect_uri=settings.GOOGLE_REDIRECT_URI,
        )

        parsed_url = urlparse(authorization_url)
        state = parse_qs(parsed_url.query).get("state", [None])[0]

        if not state:
            raise ValueError("Unable to generate OAuth state.")

        response = RedirectResponse(
            url=authorization_url,
            status_code=302,
        )

        response.set_cookie(
            key=OAUTH_STATE_COOKIE,
            value=state,
            max_age=600,
            httponly=True,
            secure=True,
            samesite="lax",
            path="/api/gmail",
        )

        return response

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to start Gmail authorization.",
        )



@router.get("/oauth/callback")
def gmail_oauth_callback(
    request: Request,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
    db: Session = Depends(get_db),
):
    if error:
        response = RedirectResponse(
            url="https://clientpilot-ai-eta.vercel.app/settings?gmail=error",
            status_code=303,
        )
        response.delete_cookie(
            key=OAUTH_STATE_COOKIE,
            path="/api/gmail",
        )
        return response

    try:
        if not code or not state:
            raise HTTPException(
                status_code=400,
                detail="Missing OAuth authorization parameters.",
            )

        browser_state = request.cookies.get(OAUTH_STATE_COOKIE)

        if not browser_state or browser_state != state:
            raise HTTPException(
                status_code=400,
                detail="OAuth state validation failed.",
            )

        if not consume_oauth_state(db, state):
            raise HTTPException(
                status_code=400,
                detail="OAuth state is invalid or expired.",
            )

        token_data = exchange_authorization_code(
            authorization_code=code,
            redirect_uri=settings.GOOGLE_REDIRECT_URI,
            state=state,
        )

        connection = save_gmail_connection(
            db=db,
            token_data=token_data,
        )

        response = RedirectResponse(
            url="https://clientpilot-ai-eta.vercel.app/settings?gmail=connected",
            status_code=303,
        )

        response.delete_cookie(
            key=OAUTH_STATE_COOKIE,
            path="/api/gmail",
        )

        return response

    except HTTPException:
        raise

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to complete Gmail authorization.",
        )


@router.get("/status")
def get_gmail_status(
    db: Session = Depends(get_db),
):
    connection = (
        db.query(GmailConnection)
        .filter(GmailConnection.is_active.is_(True))
        .first()
    )

    if not connection:
        return {
            "connected": False,
            "email_address": None,
        }

    return {
        "connected": True,
        "email_address": connection.email_address,
    }


@router.post("/disconnect")
def disconnect_gmail(
    db: Session = Depends(get_db),
):
    connection = (
        db.query(GmailConnection)
        .filter(GmailConnection.is_active.is_(True))
        .first()
    )

    if not connection:
        raise HTTPException(
            status_code=404,
            detail="No active Gmail connection found.",
        )

    connection.is_active = False

    db.commit()

    return {
        "success": True,
        "message": "Gmail disconnected successfully.",
    }
