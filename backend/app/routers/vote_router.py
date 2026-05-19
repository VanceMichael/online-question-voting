from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas import VoteCreate, VoteOut, VoteSubmit, VoteResult, VoteDetailForVoter
from app.services import vote_service

router = APIRouter(prefix="/api/votes", tags=["votes"])


@router.post("/", response_model=VoteOut, status_code=status.HTTP_201_CREATED)
async def create_vote(
    data: VoteCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    vote = await vote_service.create_vote(db, current_user.id, data)
    return vote


@router.get("/{short_code}", response_model=VoteDetailForVoter)
async def get_vote(
    short_code: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    vote = await vote_service.get_vote_by_short_code(db, short_code)
    if not vote:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vote not found")

    has_voted = await vote_service.has_user_voted(db, vote.id, current_user.id)
    return VoteDetailForVoter(
        id=vote.id,
        title=vote.title,
        description=vote.description,
        short_code=vote.short_code,
        creator_id=vote.creator_id,
        is_closed=vote_service.is_vote_expired(vote),
        deadline=vote.deadline,
        created_at=vote.created_at,
        options=vote.options,
        has_voted=has_voted,
    )


@router.post("/{short_code}/vote", status_code=status.HTTP_201_CREATED)
async def submit_vote(
    short_code: str,
    data: VoteSubmit,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    vote = await vote_service.get_vote_by_short_code(db, short_code)
    if not vote:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vote not found")

    try:
        await vote_service.submit_vote(db, vote.id, data.option_id, current_user.id)
    except ValueError as e:
        error_msg = str(e)
        if "Already voted" in error_msg:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You have already voted on this poll",
            )
        elif "closed" in error_msg.lower() or "expired" in error_msg.lower():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This vote is closed or expired",
            )
        elif "Option not found" in error_msg:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid option",
            )
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error_msg)

    return {"message": "Vote submitted successfully"}


@router.get("/{short_code}/results", response_model=VoteResult)
async def get_vote_results(
    short_code: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    vote = await vote_service.get_vote_by_short_code(db, short_code)
    if not vote:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vote not found")

    is_creator = vote.creator_id == current_user.id
    has_voted = await vote_service.has_user_voted(db, vote.id, current_user.id)

    if not is_creator and not has_voted:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You must vote before viewing results",
        )

    return await vote_service.get_vote_results(db, vote.id)
