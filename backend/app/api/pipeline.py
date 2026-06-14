from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import PipelineStage, User
from app.schemas import PipelineStageRead

router = APIRouter(prefix="/pipeline", tags=["pipeline"])


@router.get("/stages", response_model=list[PipelineStageRead])
async def list_stages(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[PipelineStage]:
    result = await db.execute(
        select(PipelineStage)
        .filter(PipelineStage.business_id == current_user.business_id)
        .order_by(PipelineStage.position)
    )
    return list(result.scalars().all())
