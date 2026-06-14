import re
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class BusinessRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    plan_code: str


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    business_id: int
    full_name: str
    email: EmailStr
    preferred_language: str
    business: BusinessRead


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    business_name: str = Field(min_length=2, max_length=120)
    preferred_language: str = "es"

    @field_validator("preferred_language")
    @classmethod
    def validate_language(cls, value: str) -> str:
        if value not in {"es", "en"}:
            raise ValueError("Language must be 'es' or 'en'.")
        return value


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class UserUpdate(BaseModel):
    preferred_language: str

    @field_validator("preferred_language")
    @classmethod
    def validate_language(cls, value: str) -> str:
        if value not in {"es", "en"}:
            raise ValueError("Language must be 'es' or 'en'.")
        return value


class PlanUpdate(BaseModel):
    plan_code: str = Field(min_length=2, max_length=32)

    @field_validator("plan_code")
    @classmethod
    def validate_plan_code(cls, value: str) -> str:
        # We'll verify if the plan exists in the database in the API layer,
        # but we can do some basic string check here.
        return value.lower()


class PipelineStageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name_es: str
    name_en: str
    category: str
    position: int


class LeadBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=40)
    source: str | None = Field(default=None, max_length=80)
    estimated_value: Decimal = Field(default=0, ge=0)
    notes: str | None = None
    next_follow_up_at: datetime | None = None

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        if not re.match(r"^[+]*[0-9\s\-()]{6,40}$", value):
            raise ValueError("Invalid phone number format.")
        return value


class LeadCreate(LeadBase):
    stage_id: int | None = None


class LeadUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, min_length=6, max_length=40)
    source: str | None = Field(default=None, max_length=80)
    estimated_value: Decimal | None = Field(default=None, ge=0)
    notes: str | None = None
    next_follow_up_at: datetime | None = None
    stage_id: int | None = None

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str | None) -> str | None:
        if value is not None and not re.match(r"^[+]*[0-9\s\-()]{6,40}$", value):
            raise ValueError("Invalid phone number format.")
        return value


class LeadStageUpdate(BaseModel):
    stage_id: int


class LeadRead(LeadBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    business_id: int
    stage_id: int
    stage: PipelineStageRead
    created_at: datetime
    updated_at: datetime


class FollowUpCreate(BaseModel):
    lead_id: int
    title: str = Field(min_length=2, max_length=160)
    due_at: datetime


class FollowUpRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    business_id: int
    lead_id: int
    title: str
    due_at: datetime
    completed: bool
    completed_at: datetime | None
    lead: LeadRead


class StageMetric(BaseModel):
    stage_id: int
    name_es: str
    name_en: str
    category: str
    total: int


class DashboardReport(BaseModel):
    total_leads: int
    won_leads: int
    lost_leads: int
    open_follow_ups: int
    overdue_follow_ups: int
    leads_by_stage: list[StageMetric]
