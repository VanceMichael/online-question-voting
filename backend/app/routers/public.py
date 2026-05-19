from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User
from app.auth import get_current_user_optional

router = APIRouter(prefix="/api/public", tags=["public"])


@router.get("/poll/{short_id}")
async def public_poll(short_id: str, db: AsyncSession = Depends(get_db), _: User | None = Depends(get_current_user_optional)):
    from app.services.poll_service import PollService
    poll = await PollService.get_by_short_id(db, short_id)
    if not poll:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Poll not found")
    from app.schemas import PollOut
    return {
        "short_id": poll.short_id,
        "title": poll.title,
        "description": poll.description,
        "created_at": poll.created_at,
        "deadline": poll.deadline,
        "is_closed": poll.is_closed,
        "is_expired": PollService.is_expired(poll),
        "options": [{"id": o.id, "text": o.text} for o in poll.options],
    }
