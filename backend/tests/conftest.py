import os
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["JWT_SECRET_KEY"] = "test-secret"

from app.core.database import Base, engine
from app.main import app
from app.services.bootstrap import seed_subscription_plans
from app.core.database import SessionLocal


@pytest.fixture(autouse=True)
def reset_database() -> Generator[None, None, None]:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_subscription_plans(db)
        db.commit()
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    with TestClient(app) as test_client:
        yield test_client


def register_user(client: TestClient, email: str = "owner@example.com") -> dict:
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Demo Owner",
            "email": email,
            "password": "super-secret",
            "business_name": "Demo Store",
            "preferred_language": "es",
        },
    )
    assert response.status_code == 201
    return response.json()


def auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}
