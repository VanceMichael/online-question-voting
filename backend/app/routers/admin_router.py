from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas import VoteListItem
from app.services import vote_service

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/votes", response_model=list[VoteListItem])
async def list_my_votes(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await vote_service.get_votes_by_creator(db, current_user.id)


@router.post("/votes/{vote_id}/close")
async def close_vote(
    vote_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    vote = await vote_service.get_vote_by_id(db, vote_id)
    if not vote:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vote not found")
    if vote.creator_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the creator can close this vote",
        )
    await vote_service.close_vote(db, vote_id)
    return {"message": "Vote closed successfully"}


@router.delete("/votes/{vote_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_vote(
    vote_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    vote = await vote_service.get_vote_by_id(db, vote_id)
    if not vote:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vote not found")
    if vote.creator_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the creator can delete this vote",
        )
    await vote_service.delete_vote(db, vote_id)


@router.get("/votes/{vote_id}/export")
async def export_vote_csv(
    vote_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    vote = await vote_service.get_vote_by_id(db, vote_id)
    if not vote:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vote not found")
    if vote.creator_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the creator can export results",
        )
    csv_content = await vote_service.export_vote_csv(db, vote_id)
    return StreamingResponse(
        iter([csv_content]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=vote_{vote_id}.csv"},
    )
