from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.security import create_access_token, hash_password, verify_password
from app.models import Business, User, SubscriptionPlan
from app.schemas import AuthResponse, LoginRequest, RegisterRequest, UserRead, UserUpdate, PlanUpdate
from app.services.bootstrap import create_default_stages, seed_subscription_plans

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest, db: Annotated[AsyncSession, Depends(get_db)]) -> AuthResponse:
    result = await db.execute(select(User).filter(User.email == payload.email.lower()))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(status_code=409, detail="Email is already registered.")

    await seed_subscription_plans(db)
    business = Business(name=payload.business_name, plan_code="free")
    db.add(business)
    await db.flush()

    await create_default_stages(db, business)
    user = User(
        business=business,
        full_name=payload.full_name,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        preferred_language=payload.preferred_language,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    return AuthResponse(access_token=create_access_token(str(user.id)), user=user)


@router.post("/login", response_model=AuthResponse)
async def login(payload: LoginRequest, db: Annotated[AsyncSession, Depends(get_db)]) -> AuthResponse:
    result = await db.execute(select(User).filter(User.email == payload.email.lower()))
    user = result.scalars().first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")

    return AuthResponse(access_token=create_access_token(str(user.id)), user=user)


@router.get("/me", response_model=UserRead)
async def read_me(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    return current_user


@router.patch("/me", response_model=UserRead)
async def update_me(
    payload: UserUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:
    current_user.preferred_language = payload.preferred_language
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    return current_user


@router.patch("/me/plan", status_code=status.HTTP_200_OK)
async def update_plan(
    payload: PlanUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict:
    # Verify the plan exists
    result = await db.execute(select(SubscriptionPlan).filter(SubscriptionPlan.code == payload.plan_code))
    plan = result.scalars().first()
    if not plan:
        raise HTTPException(status_code=400, detail="Invalid subscription plan code.")

    business = current_user.business
    business.plan_code = payload.plan_code
    db.add(business)
    await db.commit()

    return {"message": f"Plan updated successfully to {plan.name}."}
