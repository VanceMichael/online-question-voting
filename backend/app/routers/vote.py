from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user
from app.database import get_db
from app.models import User
from app.schemas import VoteCreate
from app.services.poll_service import PollService
from app.services.vote_service import VoteService

router = APIRouter(prefix="/api/votes", tags=["votes"])


@router.post("/{poll_short_id}", status_code=201)
async def cast_vote(
    data: VoteCreate,
    poll_short_id: str,
    db: AsyncSession = Depends(get_db),
    current: User = Depends(get_current_user),
):
    poll = await PollService.get_by_short_id(db, poll_short_id)
    if not poll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")
    vote = await VoteService.create(db, poll, current, data)
    return {"status": "voted", "option_id": vote.option_id}


@router.get("/me/{poll_short_id}")
async def my_vote(poll_short_id: str, db: AsyncSession = Depends(get_db), current: User = Depends(get_current_user)):
    poll = await PollService.get_by_short_id(db, poll_short_id)
    if not poll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")
    has = await VoteService.has_voted(db, current.id, poll.id)
    return {"has_voted": has, "is_expired": PollService.is_expired(poll), "is_closed": poll.is_closed}
