from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import Activity, Lead, PipelineStage, User, SubscriptionPlan
from app.schemas import LeadCreate, LeadRead, LeadStageUpdate, LeadUpdate

router = APIRouter(prefix="/leads", tags=["leads"])


async def get_stage_or_404(db: AsyncSession, business_id: int, stage_id: int) -> PipelineStage:
    result = await db.execute(
        select(PipelineStage)
        .filter(PipelineStage.business_id == business_id, PipelineStage.id == stage_id)
    )
    stage = result.scalars().first()
    if not stage:
        raise HTTPException(status_code=404, detail="Pipeline stage not found.")
    return stage


async def get_lead_or_404(db: AsyncSession, business_id: int, lead_id: int) -> Lead:
    result = await db.execute(
        select(Lead)
        .options(selectinload(Lead.stage))
        .filter(Lead.business_id == business_id, Lead.id == lead_id)
    )
    lead = result.scalars().first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")
    return lead


async def default_stage(db: AsyncSession, business_id: int) -> PipelineStage:
    result = await db.execute(
        select(PipelineStage)
        .filter(PipelineStage.business_id == business_id)
        .order_by(PipelineStage.position)
    )
    stage = result.scalars().first()
    if not stage:
        raise HTTPException(status_code=400, detail="Business does not have pipeline stages.")
    return stage


@router.get("", response_model=list[LeadRead])
async def list_leads(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    stage_id: int | None = None,
    search: str | None = Query(default=None, max_length=120),
) -> list[Lead]:
    query = (
        select(Lead)
        .options(selectinload(Lead.stage))
        .filter(Lead.business_id == current_user.business_id)
        .order_by(Lead.created_at.desc())
    )
    if stage_id is not None:
        query = query.filter(Lead.stage_id == stage_id)
    if search:
        pattern = f"%{search}%"
        query = query.filter(or_(Lead.name.ilike(pattern), Lead.phone.ilike(pattern)))
    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("", response_model=LeadRead, status_code=status.HTTP_201_CREATED)
async def create_lead(
    payload: LeadCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Lead:
    try:
        stage = (
            await get_stage_or_404(db, current_user.business_id, payload.stage_id)
            if payload.stage_id
            else await default_stage(db, current_user.business_id)
        )

        # Validate lead limit based on subscription plan
        plan_result = await db.execute(select(SubscriptionPlan).filter(SubscriptionPlan.code == current_user.business.plan_code))
        plan = plan_result.scalars().first()
        if plan:
            count_result = await db.execute(select(func.count(Lead.id)).filter(Lead.business_id == current_user.business_id))
            current_lead_count = count_result.scalar_one()
            if current_lead_count >= plan.lead_limit:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Lead limit reached for your current plan ({plan.name}). Please upgrade your plan."
                )

        lead = Lead(
            business_id=current_user.business_id,
            stage_id=stage.id,
            name=payload.name,
            phone=payload.phone,
            source=payload.source,
            estimated_value=payload.estimated_value,
            notes=payload.notes,
            next_follow_up_at=payload.next_follow_up_at,
        )
        db.add(lead)
        await db.flush()
        db.add(
            Activity(
                business_id=current_user.business_id,
                lead_id=lead.id,
                user_id=current_user.id,
                action="lead_created",
                detail=f"Lead {lead.name} was created.",
            )
        )
        await db.commit()
        return await get_lead_or_404(db, current_user.business_id, lead.id)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{lead_id}", response_model=LeadRead)
async def read_lead(
    lead_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Lead:
    return await get_lead_or_404(db, current_user.business_id, lead_id)


@router.patch("/{lead_id}", response_model=LeadRead)
async def update_lead(
    lead_id: int,
    payload: LeadUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Lead:
    lead = await get_lead_or_404(db, current_user.business_id, lead_id)
    changes = payload.model_dump(exclude_unset=True)

    old_stage_id = lead.stage_id
    if "stage_id" in changes and changes["stage_id"] is not None:
        await get_stage_or_404(db, current_user.business_id, changes["stage_id"])

    for field, value in changes.items():
        setattr(lead, field, value)

    # Determine the activity to log
    if "stage_id" in changes and changes["stage_id"] != old_stage_id:
        action = "lead_moved"
        detail = f"Lead {lead.name} moved to stage {lead.stage_id}."
    else:
        action = "lead_updated"
        detail = f"Lead {lead.name} was updated."

    db.add(
        Activity(
            business_id=current_user.business_id,
            lead_id=lead.id,
            user_id=current_user.id,
            action=action,
            detail=detail,
        )
    )
    await db.commit()
    return await get_lead_or_404(db, current_user.business_id, lead.id)


@router.patch("/{lead_id}/stage", response_model=LeadRead)
async def move_lead(
    lead_id: int,
    payload: LeadStageUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Lead:
    lead = await get_lead_or_404(db, current_user.business_id, lead_id)
    stage = await get_stage_or_404(db, current_user.business_id, payload.stage_id)
    lead.stage_id = stage.id
    db.add(
        Activity(
            business_id=current_user.business_id,
            lead_id=lead.id,
            user_id=current_user.id,
            action="lead_moved",
            detail=f"Lead moved to {stage.name_en}.",
        )
    )
    await db.commit()
    return await get_lead_or_404(db, current_user.business_id, lead.id)


@router.delete("/{lead_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lead(
    lead_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    lead = await get_lead_or_404(db, current_user.business_id, lead_id)
    await db.delete(lead)
    await db.commit()
