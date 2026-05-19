from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: UUID


class OptionCreate(BaseModel):
    content: str = Field(min_length=1, max_length=500)


class OptionOut(BaseModel):
    id: UUID
    content: str
    sort_order: int

    model_config = {"from_attributes": True}


class VoteCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str = Field(default="", max_length=2000)
    options: list[OptionCreate] = Field(min_length=2, max_length=10)
    deadline: datetime | None = None


class VoteOut(BaseModel):
    id: UUID
    title: str
    description: str
    short_code: str
    creator_id: UUID
    is_closed: bool
    deadline: datetime | None
    created_at: datetime
    options: list[OptionOut]

    model_config = {"from_attributes": True}


class VoteSubmit(BaseModel):
    option_id: UUID


class OptionResult(BaseModel):
    id: UUID
    content: str
    sort_order: int
    vote_count: int
    percentage: float


class VoteResult(BaseModel):
    id: UUID
    title: str
    description: str
    is_closed: bool
    deadline: datetime | None
    total_votes: int
    options: list[OptionResult]


class VoteListItem(BaseModel):
    id: UUID
    title: str
    short_code: str
    is_closed: bool
    deadline: datetime | None
    created_at: datetime
    total_votes: int

    model_config = {"from_attributes": True}


class VoteDetailForVoter(BaseModel):
    id: UUID
    title: str
    description: str
    short_code: str
    creator_id: UUID
    is_closed: bool
    deadline: datetime | None
    created_at: datetime
    options: list[OptionOut]
    has_voted: bool
