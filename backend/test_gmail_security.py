
from app.core.security import (
    encrypt_gmail_token,
    decrypt_gmail_token,
)


def test_gmail_token_encryption():
    original_token = "test-gmail-refresh-token-123"

    encrypted_token = encrypt_gmail_token(original_token)

    # The encrypted value must not equal the original token.
    assert encrypted_token != original_token

    # Decryption must restore the original token.
    decrypted_token = decrypt_gmail_token(encrypted_token)

    assert decrypted_token == original_token


def test_different_encryption_each_time():
    token = "test-gmail-refresh-token-123"

    encrypted_one = encrypt_gmail_token(token)
    encrypted_two = encrypt_gmail_token(token)

    # Fernet uses a random nonce, so ciphertexts should differ.
    assert encrypted_one != encrypted_two
