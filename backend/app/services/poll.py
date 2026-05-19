import secrets
import string
from datetime import datetime
from typing import List, Optional, Tuple
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status

from app.models.poll import Poll, PollOption, Vote
from app.models.user import User
from app.schemas.poll import PollCreate, PollOptionWithVotes, PollWithResults


def generate_short_code(length: int = 8) -> str:
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


async def create_poll(db: AsyncSession, poll_in: PollCreate, creator_id: int) -> Poll:
    short_code = generate_short_code()
    while await get_poll_by_short_code(db, short_code):
        short_code = generate_short_code()

    db_poll = Poll(
        title=poll_in.title,
        description=poll_in.description,
        short_code=short_code,
        creator_id=creator_id,
        deadline=poll_in.deadline,
    )
    db.add(db_poll)
    await db.flush()

    for opt in poll_in.options:
        db_option = PollOption(poll_id=db_poll.id, text=opt.text)
        db.add(db_option)

    await db.commit()

    return await get_poll_by_id(db, db_poll.id)


async def get_poll_by_short_code(db: AsyncSession, short_code: str) -> Optional[Poll]:
    result = await db.execute(
        select(Poll)
        .options(selectinload(Poll.options))
        .where(Poll.short_code == short_code)
    )
    return result.scalar_one_or_none()


async def get_poll_by_id(db: AsyncSession, poll_id: int) -> Optional[Poll]:
    result = await db.execute(
        select(Poll)
        .options(selectinload(Poll.options))
        .where(Poll.id == poll_id)
    )
    return result.scalar_one_or_none()


async def get_polls_by_creator(db: AsyncSession, creator_id: int) -> List[Poll]:
    result = await db.execute(
        select(Poll)
        .options(selectinload(Poll.options))
        .where(Poll.creator_id == creator_id)
        .order_by(Poll.created_at.desc())
    )
    return result.scalars().all()


def is_poll_active(poll: Poll) -> bool:
    if not poll.is_active:
        return False
    if poll.deadline and poll.deadline < datetime.utcnow():
        return False
    return True


async def has_user_voted(db: AsyncSession, poll_id: int, user_id: int) -> Tuple[bool, Optional[int]]:
    result = await db.execute(
        select(Vote).where(Vote.poll_id == poll_id, Vote.user_id == user_id)
    )
    vote = result.scalar_one_or_none()
    if vote:
        return True, vote.option_id
    return False, None


async def cast_vote(db: AsyncSession, poll_id: int, option_id: int, user_id: int) -> Vote:
    poll = await get_poll_by_id(db, poll_id)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")

    if not is_poll_active(poll):
        raise HTTPException(status_code=400, detail="Poll is closed")

    has_voted, _ = await has_user_voted(db, poll_id, user_id)
    if has_voted:
        raise HTTPException(status_code=409, detail="User has already voted on this poll")

    option_result = await db.execute(
        select(PollOption).where(PollOption.id == option_id, PollOption.poll_id == poll_id)
    )
    option = option_result.scalar_one_or_none()
    if not option:
        raise HTTPException(status_code=400, detail="Invalid option for this poll")

    db_vote = Vote(poll_id=poll_id, option_id=option_id, user_id=user_id)
    db.add(db_vote)
    await db.commit()
    await db.refresh(db_vote)
    return db_vote


async def get_poll_results(db: AsyncSession, poll_id: int) -> Tuple[List[PollOptionWithVotes], int]:
    vote_counts = await db.execute(
        select(Vote.option_id, func.count(Vote.id).label("count"))
        .where(Vote.poll_id == poll_id)
        .group_by(Vote.option_id)
    )
    counts = dict(vote_counts.all())

    options_result = await db.execute(
        select(PollOption).where(PollOption.poll_id == poll_id)
    )
    options = options_result.scalars().all()

    options_with_votes = []
    total_votes = sum(counts.values())
    for opt in options:
        options_with_votes.append(
            PollOptionWithVotes(
                id=opt.id,
                text=opt.text,
                vote_count=counts.get(opt.id, 0),
            )
        )

    return options_with_votes, total_votes


async def get_poll_with_results(
    db: AsyncSession, poll_id: int, user_id: int
) -> Optional[PollWithResults]:
    poll = await get_poll_by_id(db, poll_id)
    if not poll:
        return None

    options_with_votes, total_votes = await get_poll_results(db, poll_id)
    has_voted, voted_option_id = await has_user_voted(db, poll_id, user_id)

    return PollWithResults(
        id=poll.id,
        title=poll.title,
        description=poll.description,
        short_code=poll.short_code,
        creator_id=poll.creator_id,
        is_active=is_poll_active(poll),
        deadline=poll.deadline,
        created_at=poll.created_at,
        options=options_with_votes,
        total_votes=total_votes,
        user_has_voted=has_voted,
        user_voted_option_id=voted_option_id,
    )


async def close_poll(db: AsyncSession, poll_id: int, user_id: int) -> Poll:
    poll = await get_poll_by_id(db, poll_id)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")
    if poll.creator_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to close this poll")

    poll.is_active = False
    await db.commit()

    return await get_poll_by_id(db, poll_id)


async def delete_poll(db: AsyncSession, poll_id: int, user_id: int) -> None:
    poll = await get_poll_by_id(db, poll_id)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")
    if poll.creator_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this poll")

    await db.delete(poll)
    await db.commit()


async def export_poll_results_csv(db: AsyncSession, poll_id: int, user_id: int) -> str:
    poll = await get_poll_by_id(db, poll_id)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")
    if poll.creator_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to export this poll")

    options_with_votes, total_votes = await get_poll_results(db, poll_id)

    csv_lines = ["Option,Votes,Percentage"]
    for opt in options_with_votes:
        percentage = (opt.vote_count / total_votes * 100) if total_votes > 0 else 0
        csv_lines.append(f'"{opt.text}",{opt.vote_count},{percentage:.2f}')

    csv_lines.append("")
    csv_lines.append(f"Total Votes,{total_votes},100.00")

    return "\n".join(csv_lines)
