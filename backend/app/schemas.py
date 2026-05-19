from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    email: EmailStr
    created_at: datetime

    model_config = {"from_attributes": True}


class OptionOut(BaseModel):
    id: int
    text: str

    model_config = {"from_attributes": True}


class OptionResult(BaseModel):
    id: int
    text: str
    count: int
    percentage: float


class PollCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=2000)
    options: List[str] = Field(..., min_length=2, max_length=10)
    deadline: Optional[datetime] = None


class PollOut(BaseModel):
    short_id: str
    title: str
    description: Optional[str]
    created_at: datetime
    deadline: Optional[datetime]
    is_closed: bool
    options: List[OptionOut]

    model_config = {"from_attributes": True}


class PollListItem(BaseModel):
    short_id: str
    title: str
    description: Optional[str]
    created_at: datetime
    deadline: Optional[datetime]
    is_closed: bool
    total_votes: int

    model_config = {"from_attributes": True}


class PollResultOut(BaseModel):
    short_id: str
    title: str
    description: Optional[str]
    deadline: Optional[datetime]
    is_closed: bool
    total_votes: int
    is_expired: bool
    options: List[OptionResult]

    model_config = {"from_attributes": True}


class VoteCreate(BaseModel):
    option_id: int
