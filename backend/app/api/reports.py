from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import FollowUp, Lead, PipelineStage, User
from app.schemas import DashboardReport, StageMetric

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/dashboard", response_model=DashboardReport)
async def dashboard_report(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> DashboardReport:
    business_id = current_user.business_id
    
    stage_counts_result = await db.execute(
        select(
            PipelineStage.id,
            PipelineStage.name_es,
            PipelineStage.name_en,
            PipelineStage.category,
            func.count(Lead.id),
        )
        .outerjoin(Lead, Lead.stage_id == PipelineStage.id)
        .filter(PipelineStage.business_id == business_id)
        .group_by(PipelineStage.id)
        .order_by(PipelineStage.position)
    )
    stage_counts = stage_counts_result.all()

    metrics = [
        StageMetric(
            stage_id=row[0],
            name_es=row[1],
            name_en=row[2],
            category=row[3],
            total=row[4],
        )
        for row in stage_counts
    ]

    total_leads = sum(metric.total for metric in metrics)
    won_leads = sum(metric.total for metric in metrics if metric.category == "won")
    lost_leads = sum(metric.total for metric in metrics if metric.category == "lost")
    
    open_follow_ups_result = await db.execute(
        select(func.count(FollowUp.id))
        .filter(FollowUp.business_id == business_id, FollowUp.completed.is_(False))
    )
    open_follow_ups = open_follow_ups_result.scalar_one()

    overdue_follow_ups_result = await db.execute(
        select(func.count(FollowUp.id))
        .filter(
            FollowUp.business_id == business_id,
            FollowUp.completed.is_(False),
            FollowUp.due_at < datetime.now(UTC),
        )
    )
    overdue_follow_ups = overdue_follow_ups_result.scalar_one()

    return DashboardReport(
        total_leads=total_leads,
        won_leads=won_leads,
        lost_leads=lost_leads,
        open_follow_ups=open_follow_ups,
        overdue_follow_ups=overdue_follow_ups,
        leads_by_stage=metrics,
    )
