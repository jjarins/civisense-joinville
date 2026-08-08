import sqlite3

import pytest

from civisense.db import get_db


def test_public_list_filter_and_sql_injection_attempt(client):
    response = client.get("/api/occurrences?status=open")
    assert response.status_code == 200
    assert all(item["status"] == "open" for item in response.json["data"]["occurrences"])

    injection = client.get("/api/occurrences?search=%27%20OR%201%3D1%20--")
    assert injection.status_code == 200
    assert injection.json["data"]["occurrences"] == []


def test_foreign_keys_are_enforced(app):
    with app.app_context(), pytest.raises(sqlite3.IntegrityError):
        get_db().execute(
            """
            INSERT INTO occurrences (
                id, title, description, category_id, neighborhood_id, severity,
                status, address, latitude, longitude, happened_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "fk-invalida",
                "Ocorrência de teste",
                "Descrição suficientemente longa para validar o schema.",
                9999,
                9999,
                "low",
                "open",
                "Endereço de teste",
                -26.3,
                -48.84,
                "2026-08-08T10:00:00-03:00",
            ),
        )


def test_create_requires_login_and_csrf(client, auth, valid_occurrence):
    assert client.post("/api/occurrences", json=valid_occurrence).status_code == 401
    auth.login("morador@civisense.local", "Morador2026!")
    assert client.post("/api/occurrences", json=valid_occurrence).status_code == 403


def test_citizen_creates_occurrence_with_history(client, auth, valid_occurrence):
    auth.login("morador@civisense.local", "Morador2026!")
    response = client.post(
        "/api/occurrences",
        json=valid_occurrence,
        headers={"X-CSRF-Token": auth.csrf()},
    )
    assert response.status_code == 201
    occurrence = response.json["data"]
    assert occurrence["title"] == valid_occurrence["title"]
    assert occurrence["reporter_name"] == "Morador de demonstração"
    assert occurrence["history"][0]["note"] == "Ocorrência registrada pela comunidade."


def test_invalid_coordinates_are_rejected(client, auth, valid_occurrence):
    auth.login("morador@civisense.local", "Morador2026!")
    valid_occurrence["latitude"] = -20
    response = client.post(
        "/api/occurrences",
        json=valid_occurrence,
        headers={"X-CSRF-Token": auth.csrf()},
    )
    assert response.status_code == 422
    assert "latitude" in response.json["error"]["fields"]


def test_admin_updates_status_and_history(client, auth):
    auth.login()
    response = client.put(
        "/api/occurrences/demo-guanabara-buraco",
        json={"status": "resolved", "note": "Equipe confirmou a correção do pavimento."},
        headers={"X-CSRF-Token": auth.csrf()},
    )
    assert response.status_code == 200
    occurrence = response.json["data"]
    assert occurrence["status"] == "resolved"
    assert occurrence["history"][0]["note"] == "Equipe confirmou a correção do pavimento."


def test_citizen_cannot_update_or_delete(client, auth):
    auth.login("morador@civisense.local", "Morador2026!")
    headers = {"X-CSRF-Token": auth.csrf()}
    assert client.put("/api/occurrences/demo-guanabara-buraco", json={"status": "resolved"}, headers=headers).status_code == 403
    assert client.delete("/api/occurrences/demo-guanabara-buraco", headers=headers).status_code == 403


def test_admin_deletes_occurrence(client, auth):
    auth.login()
    response = client.delete(
        "/api/occurrences/demo-aventureiro-iluminacao",
        headers={"X-CSRF-Token": auth.csrf()},
    )
    assert response.status_code == 204
    assert client.get("/api/occurrences/demo-aventureiro-iluminacao").status_code == 404
