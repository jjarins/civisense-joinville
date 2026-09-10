import pytest

from civisense.db import get_db


def test_creation_always_starts_open(client, auth, valid_occurrence):
    auth.login("morador@civisense.local", "Morador2026!")
    response = client.post(
        "/api/occurrences", json={**valid_occurrence, "status": "resolved"},
        headers={"X-CSRF-Token": auth.csrf()},
    )
    assert response.status_code == 201
    assert response.json["data"]["status"] == "open"
    assert response.json["data"]["history"][0]["status"] == "open"


def test_non_ascii_csrf_is_rejected_without_server_error(client, auth):
    auth.login()
    assert client.post("/logout", data={"csrf_token": "inválido"}).status_code == 403


@pytest.mark.parametrize("field,value", [
    ("description", {"text": "Uma descrição longa que não é uma string."}),
    ("title", ["Título inválido"]),
    ("address", None),
    ("happened_at", "2026-08-08"),
])
def test_invalid_field_types_and_date_only_are_rejected(client, auth, valid_occurrence, field, value):
    auth.login()
    response = client.post(
        "/api/occurrences", json={**valid_occurrence, field: value},
        headers={"X-CSRF-Token": auth.csrf()},
    )
    assert response.status_code == 422
    assert field in response.json["error"]["fields"]


def test_naive_occurrence_time_uses_joinville_offset(client, auth, valid_occurrence):
    auth.login()
    response = client.post(
        "/api/occurrences", json={**valid_occurrence, "happened_at": "2026-08-08T08:30"},
        headers={"X-CSRF-Token": auth.csrf()},
    )
    assert response.status_code == 201
    assert response.json["data"]["happened_at"] == "2026-08-08T08:30:00-03:00"


def test_sensitive_pages_are_not_cacheable(client, auth):
    auth.login()
    for path in ("/", "/admin", "/api/occurrences"):
        assert "no-store" in client.get(path).headers["Cache-Control"]


def test_offline_shell_does_not_contain_session_data(client, auth):
    auth.login()
    html = client.get("/offline").get_data(as_text=True)
    assert "Administrador CiviSense" not in html
    assert "csrf-token" not in html
    assert "Sair" not in html


def test_date_filters_use_joinville_calendar_day(client, auth, valid_occurrence):
    auth.login()
    created = client.post(
        "/api/occurrences", json={**valid_occurrence, "happened_at": "2026-08-08T23:30:00-03:00"},
        headers={"X-CSRF-Token": auth.csrf()},
    ).json["data"]
    result = client.get("/api/occurrences?start_date=2026-08-08&end_date=2026-08-08")
    assert created["id"] in [item["id"] for item in result.json["data"]["occurrences"]]


def test_export_uses_portuguese_labels(client):
    html = client.get("/export/occurrences.html").get_data(as_text=True)
    assert '<span class="badge">high</span>' not in html
    assert '<span class="badge">Alta</span>' in html


def test_date_filters_preserve_legacy_local_timestamps(app, client):
    with app.app_context():
        get_db().execute(
            "UPDATE occurrences SET happened_at=? WHERE id=?",
            ("2026-08-08T01:30", "demo-guanabara-buraco"),
        )
        get_db().commit()
    response = client.get("/api/occurrences?start_date=2026-08-08&end_date=2026-08-08")
    assert "demo-guanabara-buraco" in [item["id"] for item in response.json["data"]["occurrences"]]
