import csv
import io
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import Vote, Option, VoteRecord, User
from app.schemas import VoteCreate, OptionResult, VoteResult, VoteListItem
from app.services.auth_service import generate_short_code


async def create_vote(db: AsyncSession, creator_id: UUID, data: VoteCreate) -> Vote:
    short_code = generate_short_code()
    while await _short_code_exists(db, short_code):
        short_code = generate_short_code()

    vote = Vote(
        title=data.title,
        description=data.description,
        short_code=short_code,
        creator_id=creator_id,
        deadline=data.deadline,
    )
    db.add(vote)
    await db.flush()

    for idx, opt in enumerate(data.options):
        option = Option(vote_id=vote.id, content=opt.content, sort_order=idx)
        db.add(option)

    await db.commit()
    await db.refresh(vote)
    result = await db.execute(
        select(Vote).options(selectinload(Vote.options)).where(Vote.id == vote.id)
    )
    return result.scalar_one()


async def _short_code_exists(db: AsyncSession, code: str) -> bool:
    result = await db.execute(select(Vote).where(Vote.short_code == code))
    return result.scalar_one_or_none() is not None


async def get_vote_by_short_code(db: AsyncSession, short_code: str) -> Vote | None:
    result = await db.execute(
        select(Vote).options(selectinload(Vote.options)).where(Vote.short_code == short_code)
    )
    return result.scalar_one_or_none()


async def get_vote_by_id(db: AsyncSession, vote_id: UUID) -> Vote | None:
    result = await db.execute(
        select(Vote).options(selectinload(Vote.options)).where(Vote.id == vote_id)
    )
    return result.scalar_one_or_none()


def is_vote_expired(vote: Vote) -> bool:
    if vote.is_closed:
        return True
    if vote.deadline and vote.deadline <= datetime.now(timezone.utc):
        return True
    return False


async def has_user_voted(db: AsyncSession, vote_id: UUID, user_id: UUID) -> bool:
    result = await db.execute(
        select(VoteRecord).where(
            and_(VoteRecord.vote_id == vote_id, VoteRecord.user_id == user_id)
        )
    )
    return result.scalar_one_or_none() is not None


async def submit_vote(db: AsyncSession, vote_id: UUID, option_id: UUID, user_id: UUID) -> VoteRecord:
    vote = await get_vote_by_id(db, vote_id)
    if not vote:
        raise ValueError("Vote not found")
    if is_vote_expired(vote):
        raise ValueError("Vote is closed or expired")

    option_exists = any(opt.id == option_id for opt in vote.options)
    if not option_exists:
        raise ValueError("Option not found in this vote")

    already_voted = await has_user_voted(db, vote_id, user_id)
    if already_voted:
        raise ValueError("Already voted")

    record = VoteRecord(vote_id=vote_id, option_id=option_id, user_id=user_id)
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def get_vote_results(db: AsyncSession, vote_id: UUID) -> VoteResult:
    vote = await get_vote_by_id(db, vote_id)
    if not vote:
        raise ValueError("Vote not found")

    total_result = await db.execute(
        select(func.count(VoteRecord.id)).where(VoteRecord.vote_id == vote_id)
    )
    total_votes = total_result.scalar() or 0

    option_results = []
    for opt in vote.options:
        count_result = await db.execute(
            select(func.count(VoteRecord.id)).where(VoteRecord.option_id == opt.id)
        )
        vote_count = count_result.scalar() or 0
        percentage = round((vote_count / total_votes * 100), 1) if total_votes > 0 else 0.0
        option_results.append(
            OptionResult(
                id=opt.id,
                content=opt.content,
                sort_order=opt.sort_order,
                vote_count=vote_count,
                percentage=percentage,
            )
        )

    return VoteResult(
        id=vote.id,
        title=vote.title,
        description=vote.description,
        is_closed=vote.is_closed or (vote.deadline is not None and vote.deadline <= datetime.now(timezone.utc)),
        deadline=vote.deadline,
        total_votes=total_votes,
        options=option_results,
    )


async def close_vote(db: AsyncSession, vote_id: UUID) -> Vote:
    vote = await get_vote_by_id(db, vote_id)
    if not vote:
        raise ValueError("Vote not found")
    vote.is_closed = True
    await db.commit()
    await db.refresh(vote)
    return vote


async def delete_vote(db: AsyncSession, vote_id: UUID) -> None:
    vote = await get_vote_by_id(db, vote_id)
    if not vote:
        raise ValueError("Vote not found")
    await db.delete(vote)
    await db.commit()


async def get_votes_by_creator(db: AsyncSession, creator_id: UUID) -> list[VoteListItem]:
    result = await db.execute(
        select(Vote).where(Vote.creator_id == creator_id).order_by(Vote.created_at.desc())
    )
    votes = result.scalars().all()
    items = []
    for v in votes:
        count_result = await db.execute(
            select(func.count(VoteRecord.id)).where(VoteRecord.vote_id == v.id)
        )
        total = count_result.scalar() or 0
        items.append(
            VoteListItem(
                id=v.id,
                title=v.title,
                short_code=v.short_code,
                is_closed=v.is_closed,
                deadline=v.deadline,
                created_at=v.created_at,
                total_votes=total,
            )
        )
    return items


async def export_vote_csv(db: AsyncSession, vote_id: UUID) -> str:
    vote = await get_vote_by_id(db, vote_id)
    if not vote:
        raise ValueError("Vote not found")

    result = await db.execute(
        select(VoteRecord)
        .where(VoteRecord.vote_id == vote_id)
        .order_by(VoteRecord.created_at)
    )
    records = result.scalars().all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["user_email", "option_content", "voted_at"])

    for record in records:
        user_result = await db.execute(select(User).where(User.id == record.user_id))
        user = user_result.scalar_one()
        option_result = await db.execute(select(Option).where(Option.id == record.option_id))
        option = option_result.scalar_one()
        writer.writerow([user.email, option.content, record.created_at.isoformat()])

    return output.getvalue()
