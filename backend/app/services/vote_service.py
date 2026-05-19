from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Vote, Poll, User
from app.schemas import VoteCreate


class VoteService:
    @staticmethod
    async def has_voted(db: AsyncSession, user_id: int, poll_id: int) -> bool:
        result = await db.execute(
            select(Vote.id).where(Vote.user_id == user_id, Vote.poll_id == poll_id)
        )
        return result.scalar_one_or_none() is not None

    @staticmethod
    async def create(db: AsyncSession, poll: Poll, user: User, data: VoteCreate) -> Vote:
        from fastapi import HTTPException, status

        if not PollService.can_vote(poll):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Poll is closed or expired")

        if await VoteService.has_voted(db, user.id, poll.id):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already voted")

        option_ids = {opt.id for opt in poll.options}
        if data.option_id not in option_ids:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid option")

        vote = Vote(user_id=user.id, poll_id=poll.id, option_id=data.option_id)
        db.add(vote)
        await db.flush()
        await db.refresh(vote)
        return vote


from app.services.poll_service import PollService
