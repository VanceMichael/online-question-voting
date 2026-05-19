from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user
from app.database import get_db
from app.models import User
from app.schemas import PollCreate, PollOut, PollListItem
from app.services.poll_service import PollService

router = APIRouter(prefix="/api/polls", tags=["polls"])


@router.post("", response_model=PollOut, status_code=201)
async def create_poll(data: PollCreate, db: AsyncSession = Depends(get_db), current: User = Depends(get_current_user)):
    return await PollService.create(db, data, current)


@router.get("/mine", response_model=list[PollListItem])
async def my_polls(db: AsyncSession = Depends(get_db), current: User = Depends(get_current_user)):
    return await PollService.list_by_creator(db, current.id)


@router.get("/{short_id}", response_model=PollOut)
async def get_poll(short_id: str, db: AsyncSession = Depends(get_db)):
    poll = await PollService.get_by_short_id(db, short_id)
    if not poll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")
    return PollOut.model_validate(poll)


@router.post("/{short_id}/close")
async def close_poll(short_id: str, db: AsyncSession = Depends(get_db), current: User = Depends(get_current_user)):
    poll = await PollService.get_by_short_id(db, short_id)
    if not poll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")
    await PollService.close(db, poll, current)
    return {"status": "closed"}


@router.delete("/{short_id}", status_code=204)
async def delete_poll(short_id: str, db: AsyncSession = Depends(get_db), current: User = Depends(get_current_user)):
    poll = await PollService.get_by_short_id(db, short_id)
    if not poll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")
    await PollService.delete(db, poll, current)


@router.get("/{short_id}/results")
async def get_results(short_id: str, db: AsyncSession = Depends(get_db), current: User = Depends(get_current_user)):
    from app.services.vote_service import VoteService

    poll = await PollService.get_by_short_id(db, short_id)
    if not poll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")

    is_creator = poll.creator_id == current.id
    has_voted = await VoteService.has_voted(db, current.id, poll.id)

    if not (is_creator or has_voted):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only creator or voters can see results")

    return await PollService.get_result(db, poll)


@router.get("/{short_id}/export")
async def export_csv(short_id: str, db: AsyncSession = Depends(get_db), current: User = Depends(get_current_user)):
    poll = await PollService.get_by_short_id(db, short_id)
    if not poll:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")
    if poll.creator_id != current.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not the creator")

    csv_content = await PollService.to_csv(db, poll)
    from fastapi.responses import StreamingResponse
    import io
    return StreamingResponse(
        io.StringIO(csv_content),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=poll_{short_id}.csv"},
    )
