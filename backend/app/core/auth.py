from fastapi import HTTPException, Request, status
from itsdangerous import (
    URLSafeTimedSerializer,
    BadSignature,
    SignatureExpired,
)

from app.core.config import settings


SESSION_COOKIE_NAME = "clientpilot_session"
SESSION_MAX_AGE = 60 * 60 * 24 * 7


def verify_clientpilot_session(request: Request):
    session_token = request.cookies.get(SESSION_COOKIE_NAME)

    if not session_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    try:
        serializer = URLSafeTimedSerializer(
            settings.SECRET_KEY,
            salt="clientpilot-auth-session",
        )

        session_data = serializer.loads(
            session_token,
            max_age=SESSION_MAX_AGE,
        )

        if session_data.get("authenticated") is not True:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid session.",
            )

        return True

    except (BadSignature, SignatureExpired):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or invalid. Please log in again.",
        )