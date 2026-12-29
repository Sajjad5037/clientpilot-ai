
from pydantic import BaseModel, EmailStr, Field


class GmailSendRequest(BaseModel):
    recipient: EmailStr
    subject: str = Field(min_length=1, max_length=998)
    body: str = Field(min_length=1)
