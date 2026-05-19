from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional


class PollOptionCreate(BaseModel):
    text: str


class PollCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    options: List[PollOptionCreate] = Field(..., min_length=2, max_length=10)
    deadline: Optional[datetime] = None


class PollOption(BaseModel):
    id: int
    text: str

    class Config:
        from_attributes = True


class PollOptionWithVotes(PollOption):
    vote_count: int


class Poll(BaseModel):
    id: int
    title: str
    description: Optional[str]
    short_code: str
    creator_id: int
    is_active: bool
    deadline: Optional[datetime]
    created_at: datetime
    options: List[PollOption]

    class Config:
        from_attributes = True


class PollWithResults(Poll):
    options: List[PollOptionWithVotes]
    total_votes: int
    user_has_voted: bool
    user_voted_option_id: Optional[int]


class VoteCreate(BaseModel):
    option_id: int
