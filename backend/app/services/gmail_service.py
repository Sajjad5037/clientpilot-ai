
import secrets
from datetime import datetime, timedelta, timezone
import base64
from email.message import EmailMessage
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from sqlalchemy.orm import Session
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request as GoogleAuthRequest
from app.core.config import settings
from app.core.security import (
    encrypt_gmail_token,
    decrypt_gmail_token,
)
from app.db.models import GmailConnection, GmailOAuthState


# Start with the minimum scope required to send emails.
GMAIL_SCOPES = [
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/gmail.metadata",
]

OAUTH_STATE_EXPIRY_MINUTES = 10


def send_gmail_message(
    db: Session,
    connection: GmailConnection,
    recipient: str,
    subject: str,
    body: str,
) -> dict:
    """
    Send an email through the authenticated Gmail account.
    """

    credentials = get_gmail_credentials(db, connection)

    gmail_service = build(
        "gmail",
        "v1",
        credentials=credentials,
        cache_discovery=False,
    )

    message = EmailMessage()
    message["To"] = recipient
    message["From"] = connection.email_address
    message["Subject"] = subject
    message.set_content(body)

    encoded_message = base64.urlsafe_b64encode(
        message.as_bytes()
    ).decode("utf-8")

    result = (
        gmail_service.users()
        .messages()
        .send(
            userId="me",
            body={"raw": encoded_message},
        )
        .execute()
    )

    return {
        "success": True,
        "message_id": result["id"],
        "thread_id": result["threadId"],
    }

def get_gmail_profile(
    db: Session,
    connection: GmailConnection,
) -> dict:
    """
    Retrieve the authenticated Gmail user's profile.
    """

    credentials = get_gmail_credentials(db, connection)

    gmail_service = build(
        "gmail",
        "v1",
        credentials=credentials,
        cache_discovery=False,
    )

    profile = (
        gmail_service.users()
        .getProfile(userId="me")
        .execute()
    )

    return {
        "email_address": profile["emailAddress"],
        "messages_total": profile["messagesTotal"],
        "threads_total": profile["threadsTotal"],
    }

def get_gmail_credentials(
    db: Session,
    connection: GmailConnection,
) -> Credentials:
    """
    Retrieve valid Google credentials using the saved refresh token.
    Refresh the access token when necessary.
    """

    refresh_token = decrypt_gmail_token(
        connection.refresh_token_encrypted
    )

    access_token = (
        decrypt_gmail_token(connection.access_token_encrypted)
        if connection.access_token_encrypted
        else None
    )

    credentials = Credentials(
        token=access_token,
        refresh_token=refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=settings.GOOGLE_CLIENT_ID,
        client_secret=settings.GOOGLE_CLIENT_SECRET,
        scopes=connection.scopes.split() if connection.scopes else GMAIL_SCOPES,
    )

    if not credentials.valid:
        credentials.refresh(GoogleAuthRequest())

        connection.access_token_encrypted = encrypt_gmail_token(
            credentials.token
        )
        connection.token_expiry = credentials.expiry

        db.commit()

    return credentials

def get_google_oauth_flow(redirect_uri: str) -> Flow:
    """
    Create a Google OAuth flow using the configured credentials.
    """

    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        raise ValueError("Google OAuth credentials are not configured.")

    client_config = {
        "web": {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [redirect_uri],
        }
    }

    return Flow.from_client_config(
        client_config=client_config,
        scopes=GMAIL_SCOPES,
        redirect_uri=redirect_uri,
    )


def create_oauth_state(
    db: Session,
    code_verifier: str,
) -> str:
    """
    Generate and persist a short-lived OAuth state and PKCE verifier.
    """

    state = secrets.token_urlsafe(32)

    oauth_state = GmailOAuthState(
        state=state,
        code_verifier=code_verifier,
        expires_at=datetime.now(timezone.utc)
        + timedelta(minutes=OAUTH_STATE_EXPIRY_MINUTES),
    )

    db.add(oauth_state)
    db.commit()

    return state



def consume_oauth_state(
    db: Session,
    state: str,
) -> str | None:
    """
    Validate and consume an OAuth state.

    Returns its PKCE verifier if valid.
    A state can only be used once and must not be expired.
    """

    if not state:
        return None

    oauth_state = (
        db.query(GmailOAuthState)
        .filter(GmailOAuthState.state == state)
        .with_for_update()
        .first()
    )

    if not oauth_state:
        return None

    now = datetime.now(timezone.utc)
    expires_at = oauth_state.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= now:
        db.delete(oauth_state)
        db.commit()
        return None

    code_verifier = oauth_state.code_verifier

    db.delete(oauth_state)
    db.commit()

    return code_verifier


def generate_authorization_url(
    db: Session,
    redirect_uri: str,
) -> str:
    """
    Generate Google authorization URL and persist its PKCE verifier.
    """

    flow = get_google_oauth_flow(redirect_uri)

    flow.code_verifier = secrets.token_urlsafe(64)

    state = create_oauth_state(
        db=db,
        code_verifier=flow.code_verifier,
    )

    authorization_url, _ = flow.authorization_url(
        access_type="offline",
        include_granted_scopes="true",
        prompt="consent",
        state=state,
        code_challenge_method="S256",
    )

    return authorization_url


def exchange_authorization_code(
    authorization_code: str,
    redirect_uri: str,
    state: str,
    code_verifier: str,
) -> dict:
    """
    Exchange Google's authorization code using the original PKCE verifier.
    """

    flow = get_google_oauth_flow(redirect_uri)

    flow.code_verifier = code_verifier

    flow.fetch_token(
        code=authorization_code,
    )

    credentials = flow.credentials

    gmail_service = build(
        "gmail",
        "v1",
        credentials=credentials,
        cache_discovery=False,
    )

    profile = (
        gmail_service.users()
        .getProfile(userId="me")
        .execute()
    )

    return {
        "email_address": profile["emailAddress"],
        "access_token": credentials.token,
        "refresh_token": credentials.refresh_token,
        "token_expiry": credentials.expiry,
        "scopes": " ".join(credentials.scopes or GMAIL_SCOPES),
    }


def save_gmail_connection(
    db: Session,
    token_data: dict,
) -> GmailConnection:
    """
    Encrypt and save Gmail credentials in PostgreSQL.
    Preserve an existing refresh token if Google does not return a new one.
    """

    email_address = token_data["email_address"]

    connection = (
        db.query(GmailConnection)
        .filter(GmailConnection.email_address == email_address)
        .first()
    )

    refresh_token = token_data.get("refresh_token")

    if refresh_token:
        refresh_token_encrypted = encrypt_gmail_token(refresh_token)
    elif connection:
        refresh_token_encrypted = connection.refresh_token_encrypted
    else:
        raise ValueError(
            "Google did not provide a refresh token. "
            "Please reconnect with consent."
        )

    access_token = token_data.get("access_token")

    access_token_encrypted = (
        encrypt_gmail_token(access_token)
        if access_token
        else None
    )

    if connection:
        connection.refresh_token_encrypted = refresh_token_encrypted
        connection.access_token_encrypted = access_token_encrypted
        connection.token_expiry = token_data.get("token_expiry")
        connection.scopes = token_data.get("scopes")
        connection.is_active = True

    else:
        connection = GmailConnection(
            email_address=email_address,
            refresh_token_encrypted=refresh_token_encrypted,
            access_token_encrypted=access_token_encrypted,
            token_expiry=token_data.get("token_expiry"),
            scopes=token_data.get("scopes"),
            is_active=True,
        )

        db.add(connection)

    db.commit()
    db.refresh(connection)

    return connection
