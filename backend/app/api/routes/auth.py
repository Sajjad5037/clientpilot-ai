from fastapi import APIRouter, HTTPException, Request, Response, status
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired

from app.core.config import settings
from app.schemas.auth import LoginRequest

router = APIRouter()

SESSION_COOKIE_NAME = "clientpilot_session"
SESSION_MAX_AGE = 60 * 60 * 24 * 7  # 7 days


def get_session_serializer():
    if not settings.SECRET_KEY:
        raise ValueError("SECRET_KEY is not configured.")

    return URLSafeTimedSerializer(
        settings.SECRET_KEY,
        salt="clientpilot-auth-session",
    )


@router.post("/login")
def login(payload: LoginRequest, response: Response):
    configured_password = settings.CLIENTPILOT_ACCESS_PASSWORD

    if not configured_password:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="ClientPilot access password is not configured.",
        )

    if payload.password != configured_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password.",
        )

    serializer = get_session_serializer()
    session_token = serializer.dumps({"authenticated": True})

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=session_token,
        max_age=SESSION_MAX_AGE,
        httponly=True,
        secure=settings.ENVIRONMENT == "production",
        samesite=(
            "none"
            if settings.ENVIRONMENT == "production"
            else "lax"
        ),
        path="/",
    )

    return {
        "success": True,
        "message": "Login successful.",
    }


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        httponly=True,
        secure=settings.ENVIRONMENT == "production",
        samesite="lax",
        path="/",
    )

    return {
        "success": True,
        "message": "Logged out successfully.",
    }


@router.get("/status")
def auth_status(request: Request):
    session_token = request.cookies.get(SESSION_COOKIE_NAME)

    if not session_token:
        return {"authenticated": False}

    try:
        serializer = get_session_serializer()

        serializer.loads(
            session_token,
            max_age=SESSION_MAX_AGE,
        )

        return {"authenticated": True}

    except (BadSignature, SignatureExpired):
        return {"authenticated": False}