from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Business, PipelineStage, SubscriptionPlan


DEFAULT_PLANS = [
    {"code": "free", "name": "Free", "lead_limit": 100},
    {"code": "pro", "name": "Pro", "lead_limit": 1_000},
    {"code": "business", "name": "Business", "lead_limit": 10_000},
]

DEFAULT_STAGES = [
    {"name_es": "Nuevo", "name_en": "New", "category": "open", "position": 1},
    {"name_es": "Contactado", "name_en": "Contacted", "category": "open", "position": 2},
    {"name_es": "Interesado", "name_en": "Interested", "category": "open", "position": 3},
    {"name_es": "Ganado", "name_en": "Won", "category": "won", "position": 4},
    {"name_es": "Perdido", "name_en": "Lost", "category": "lost", "position": 5},
]


async def seed_subscription_plans(db: AsyncSession) -> None:
    result = await db.execute(select(SubscriptionPlan))
    existing_codes = {plan.code for plan in result.scalars().all()}
    for plan in DEFAULT_PLANS:
        if plan["code"] not in existing_codes:
            db.add(SubscriptionPlan(**plan))


async def create_default_stages(db: AsyncSession, business: Business) -> None:
    for stage in DEFAULT_STAGES:
        db.add(PipelineStage(business=business, **stage))
