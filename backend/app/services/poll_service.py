from datetime import datetime, timezone
from typing import List, Optional, Tuple

import shortuuid
from fastapi import HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Poll, Option, Vote, User
from app.schemas import PollCreate, PollOut, PollListItem, PollResultOut, OptionResult


class PollService:
    @staticmethod
    async def create(db: AsyncSession, data: PollCreate, creator: User) -> PollOut:
        poll = Poll(
            short_id=shortuuid.ShortUUID().random(length=8),
            title=data.title,
            description=data.description,
            deadline=data.deadline,
            creator_id=creator.id,
        )
        db.add(poll)
        await db.flush()

        for text in data.options:
            db.add(Option(poll_id=poll.id, text=text))

        await db.flush()
        result = await db.execute(
            select(Poll)
            .options(selectinload(Poll.options))
            .where(Poll.id == poll.id)
        )
        poll = result.scalar_one()
        return PollOut.model_validate(poll)

    @staticmethod
    async def get_by_short_id(db: AsyncSession, short_id: str) -> Optional[Poll]:
        result = await db.execute(
            select(Poll)
            .options(selectinload(Poll.options))
            .where(Poll.short_id == short_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def list_by_creator(db: AsyncSession, creator_id: int) -> List[PollListItem]:
        result = await db.execute(
            select(Poll)
            .where(Poll.creator_id == creator_id)
            .order_by(Poll.created_at.desc())
        )
        polls = result.scalars().all()
        out: List[PollListItem] = []
        for poll_obj in polls:
            total_r = await db.execute(select(func.count(Vote.id)).where(Vote.poll_id == poll_obj.id))
            total_votes = total_r.scalar() or 0
            out.append(
                PollListItem(
                    short_id=poll_obj.short_id,
                    title=poll_obj.title,
                    description=poll_obj.description,
                    created_at=poll_obj.created_at,
                    deadline=poll_obj.deadline,
                    is_closed=poll_obj.is_closed,
                    total_votes=total_votes,
                )
            )
        return out

    @staticmethod
    async def close(db: AsyncSession, poll: Poll, user: User) -> None:
        if poll.creator_id != user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the creator")
        poll.is_closed = True
        await db.flush()

    @staticmethod
    async def delete(db: AsyncSession, poll: Poll, user: User) -> None:
        if poll.creator_id != user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the creator")
        await db.delete(poll)
        await db.flush()

    @staticmethod
    def is_expired(poll: Poll) -> bool:
        if poll.deadline is None:
            return False
        if poll.deadline.tzinfo is None:
            return datetime.now(timezone.utc) > poll.deadline.replace(tzinfo=timezone.utc)
        return datetime.now(timezone.utc) > poll.deadline

    @staticmethod
    def can_vote(poll: Poll) -> bool:
        if poll.is_closed:
            return False
        return not PollService.is_expired(poll)

    @staticmethod
    async def get_result(db: AsyncSession, poll: Poll) -> PollResultOut:
        total_result = await db.execute(select(func.count(Vote.id)).where(Vote.poll_id == poll.id))
        total_votes = total_result.scalar() or 0

        per_option: List[Tuple[int, str, int]] = []
        for opt in poll.options:
            r = await db.execute(select(func.count(Vote.id)).where(Vote.option_id == opt.id))
            cnt = r.scalar() or 0
            per_option.append((opt.id, opt.text, cnt))

        options_result: List[OptionResult] = []
        for opt_id, text, cnt in per_option:
            pct = round((cnt / total_votes) * 100, 1) if total_votes > 0 else 0.0
            options_result.append(OptionResult(id=opt_id, text=text, count=cnt, percentage=pct))

        return PollResultOut(
            short_id=poll.short_id,
            title=poll.title,
            description=poll.description,
            deadline=poll.deadline,
            is_closed=poll.is_closed,
            total_votes=total_votes,
            is_expired=PollService.is_expired(poll),
            options=options_result,
        )

    @staticmethod
    async def to_csv(db: AsyncSession, poll: Poll) -> str:
        total_result = await db.execute(select(func.count(Vote.id)).where(Vote.poll_id == poll.id))
        total_votes = total_result.scalar() or 0

        lines = ["option_id,text,vote_count,percentage"]
        for opt in poll.options:
            r = await db.execute(select(func.count(Vote.id)).where(Vote.option_id == opt.id))
            cnt = r.scalar() or 0
            pct = round((cnt / total_votes) * 100, 1) if total_votes > 0 else 0.0
            lines.append(f"{opt.id},\"{opt.text}\",{cnt},{pct}")
        lines.append("")
        lines.append(f"total_votes,{total_votes}")
        lines.append(f"title,\"{poll.title}\"")
        return "\n".join(lines)
