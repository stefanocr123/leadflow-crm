from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.api.leads import get_lead_or_404
from app.core.database import get_db
from app.models import Activity, FollowUp, Lead, User
from app.schemas import FollowUpCreate, FollowUpRead

router = APIRouter(prefix="/follow-ups", tags=["follow-ups"])


async def get_follow_up_or_404(db: AsyncSession, business_id: int, follow_up_id: int) -> FollowUp:
    result = await db.execute(
        select(FollowUp)
        .options(selectinload(FollowUp.lead).selectinload(Lead.stage))
        .filter(FollowUp.business_id == business_id, FollowUp.id == follow_up_id)
    )
    follow_up = result.scalars().first()
    if not follow_up:
        raise HTTPException(status_code=404, detail="Follow-up not found.")
    return follow_up


@router.get("", response_model=list[FollowUpRead])
async def list_follow_ups(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    completed: bool | None = None,
) -> list[FollowUp]:
    query = (
        select(FollowUp)
        .options(selectinload(FollowUp.lead).selectinload(Lead.stage))
        .filter(FollowUp.business_id == current_user.business_id)
        .order_by(FollowUp.completed, FollowUp.due_at)
    )
    if completed is not None:
        query = query.filter(FollowUp.completed == completed)
    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("", response_model=FollowUpRead, status_code=status.HTTP_201_CREATED)
async def create_follow_up(
    payload: FollowUpCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> FollowUp:
    lead = await get_lead_or_404(db, current_user.business_id, payload.lead_id)
    follow_up = FollowUp(
        business_id=current_user.business_id,
        lead_id=lead.id,
        title=payload.title,
        due_at=payload.due_at,
    )
    lead.next_follow_up_at = payload.due_at
    db.add(follow_up)
    await db.flush()
    db.add(
        Activity(
            business_id=current_user.business_id,
            lead_id=lead.id,
            user_id=current_user.id,
            action="follow_up_created",
            detail=payload.title,
        )
    )
    await db.commit()
    return await get_follow_up_or_404(db, current_user.business_id, follow_up.id)


@router.patch("/{follow_up_id}/complete", response_model=FollowUpRead)
async def complete_follow_up(
    follow_up_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> FollowUp:
    follow_up = await get_follow_up_or_404(db, current_user.business_id, follow_up_id)
    follow_up.completed = True
    follow_up.completed_at = datetime.now(UTC)
    db.add(
        Activity(
            business_id=current_user.business_id,
            lead_id=follow_up.lead_id,
            user_id=current_user.id,
            action="follow_up_completed",
            detail=follow_up.title,
        )
    )
    await db.commit()
    return await get_follow_up_or_404(db, current_user.business_id, follow_up.id)
