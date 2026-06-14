from datetime import UTC, datetime, timedelta

from tests.conftest import auth_headers, register_user


def test_lead_pipeline_followups_and_reports(client):
    auth = register_user(client)
    headers = auth_headers(auth["access_token"])

    stages = client.get("/api/pipeline/stages", headers=headers)
    assert stages.status_code == 200
    assert [stage["name_en"] for stage in stages.json()] == [
        "New",
        "Contacted",
        "Interested",
        "Won",
        "Lost",
    ]

    lead = client.post(
        "/api/leads",
        headers=headers,
        json={
            "name": "Ana Perez",
            "phone": "+51999999999",
            "source": "Instagram",
            "estimated_value": 120,
            "notes": "Interested in the starter package.",
        },
    )
    assert lead.status_code == 201
    lead_id = lead.json()["id"]

    won_stage = next(stage for stage in stages.json() if stage["category"] == "won")
    moved = client.patch(
        f"/api/leads/{lead_id}/stage",
        headers=headers,
        json={"stage_id": won_stage["id"]},
    )
    assert moved.status_code == 200
    assert moved.json()["stage"]["name_en"] == "Won"

    due_at = (datetime.now(UTC) + timedelta(days=1)).isoformat()
    follow_up = client.post(
        "/api/follow-ups",
        headers=headers,
        json={"lead_id": lead_id, "title": "Send product catalog", "due_at": due_at},
    )
    assert follow_up.status_code == 201
    follow_up_id = follow_up.json()["id"]

    completed = client.patch(f"/api/follow-ups/{follow_up_id}/complete", headers=headers)
    assert completed.status_code == 200
    assert completed.json()["completed"] is True

    report = client.get("/api/reports/dashboard", headers=headers)
    assert report.status_code == 200
    body = report.json()
    assert body["total_leads"] == 1
    assert body["won_leads"] == 1
    assert body["open_follow_ups"] == 0


def test_business_data_is_isolated(client):
    first = register_user(client, "first@example.com")
    second = register_user(client, "second@example.com")

    first_headers = auth_headers(first["access_token"])
    second_headers = auth_headers(second["access_token"])

    created = client.post(
        "/api/leads",
        headers=first_headers,
        json={"name": "Private Lead", "phone": "+51911111111"},
    )
    assert created.status_code == 201

    first_list = client.get("/api/leads", headers=first_headers)
    second_list = client.get("/api/leads", headers=second_headers)

    assert len(first_list.json()) == 1
    assert second_list.json() == []
