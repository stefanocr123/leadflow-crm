from tests.conftest import auth_headers, register_user


def test_register_login_and_language_preference(client):
    data = register_user(client)
    assert data["user"]["business"]["name"] == "Demo Store"
    assert data["user"]["preferred_language"] == "es"

    login = client.post(
        "/api/auth/login",
        json={"email": "owner@example.com", "password": "super-secret"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    updated = client.patch(
        "/api/auth/me",
        headers=auth_headers(token),
        json={"preferred_language": "en"},
    )
    assert updated.status_code == 200
    assert updated.json()["preferred_language"] == "en"
