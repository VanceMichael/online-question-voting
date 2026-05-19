from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import PlainTextResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.poll import PollCreate, Poll, PollWithResults, VoteCreate
from app.services.poll import (
    create_poll,
    get_poll_by_short_code,
    get_poll_with_results,
    cast_vote,
    get_polls_by_creator,
    close_poll,
    delete_poll,
    export_poll_results_csv,
    is_poll_active,
)

router = APIRouter(prefix="/polls", tags=["polls"])


@router.post("", response_model=Poll, status_code=status.HTTP_201_CREATED)
async def create_new_poll(
    poll_in: PollCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await create_poll(db=db, poll_in=poll_in, creator_id=current_user.id)


@router.get("/mine", response_model=List[Poll])
async def list_my_polls(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_polls_by_creator(db=db, creator_id=current_user.id)


@router.get("/{short_code}", response_model=Poll)
async def get_poll(short_code: str, db: AsyncSession = Depends(get_db)):
    poll = await get_poll_by_short_code(db=db, short_code=short_code)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")
    return poll


@router.get("/{short_code}/results", response_model=PollWithResults)
async def get_poll_results_endpoint(
    short_code: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    poll = await get_poll_by_short_code(db=db, short_code=short_code)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")

    results = await get_poll_with_results(db=db, poll_id=poll.id, user_id=current_user.id)

    if poll.creator_id != current_user.id and not results.user_has_voted:
        raise HTTPException(
            status_code=403,
            detail="You must vote first to see the results",
        )

    return results


@router.post("/{short_code}/vote", status_code=status.HTTP_201_CREATED)
async def vote_on_poll(
    short_code: str,
    vote_in: VoteCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    poll = await get_poll_by_short_code(db=db, short_code=short_code)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")

    await cast_vote(
        db=db,
        poll_id=poll.id,
        option_id=vote_in.option_id,
        user_id=current_user.id,
    )
    return {"message": "Vote cast successfully"}


@router.post("/{short_code}/close", response_model=Poll)
async def close_poll_endpoint(
    short_code: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    poll = await get_poll_by_short_code(db=db, short_code=short_code)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")
    return await close_poll(db=db, poll_id=poll.id, user_id=current_user.id)


@router.delete("/{short_code}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_poll_endpoint(
    short_code: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    poll = await get_poll_by_short_code(db=db, short_code=short_code)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")
    await delete_poll(db=db, poll_id=poll.id, user_id=current_user.id)
    return None


@router.get("/{short_code}/export", response_class=PlainTextResponse)
async def export_poll_csv(
    short_code: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    poll = await get_poll_by_short_code(db=db, short_code=short_code)
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")

    csv_content = await export_poll_results_csv(
        db=db, poll_id=poll.id, user_id=current_user.id
    )
    return PlainTextResponse(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=poll_{short_code}.csv"},
    )
