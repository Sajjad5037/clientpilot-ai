
from cryptography.fernet import Fernet, InvalidToken
from app.core.config import settings


def get_gmail_token_cipher() -> Fernet:
    """
    Return a Fernet cipher configured with the Gmail token encryption key.
    """
    encryption_key = settings.GMAIL_TOKEN_ENCRYPTION_KEY

    if not encryption_key:
        raise ValueError(
            "GMAIL_TOKEN_ENCRYPTION_KEY is not configured."
        )

    try:
        return Fernet(encryption_key.encode("utf-8"))
    except (ValueError, TypeError) as exc:
        raise ValueError(
            "GMAIL_TOKEN_ENCRYPTION_KEY is invalid. "
            "Generate a valid Fernet key."
        ) from exc


def encrypt_gmail_token(token: str) -> str:
    """
    Encrypt a Gmail OAuth token before database storage.
    """
    if not token:
        raise ValueError("Cannot encrypt an empty Gmail token.")

    cipher = get_gmail_token_cipher()

    encrypted_token = cipher.encrypt(
        token.encode("utf-8")
    )

    return encrypted_token.decode("utf-8")


def decrypt_gmail_token(encrypted_token: str) -> str:
    """
    Decrypt a Gmail OAuth token retrieved from the database.
    """
    if not encrypted_token:
        raise ValueError("Cannot decrypt an empty Gmail token.")

    cipher = get_gmail_token_cipher()

    try:
        decrypted_token = cipher.decrypt(
            encrypted_token.encode("utf-8")
        )

        return decrypted_token.decode("utf-8")

    except InvalidToken as exc:
        raise ValueError(
            "Unable to decrypt Gmail token. "
            "Check that the encryption key is correct."
        ) from exc
