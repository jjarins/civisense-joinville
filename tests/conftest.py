import pytest

from civisense import create_app
from seed import seed_database


@pytest.fixture()
def app(tmp_path):
    application = create_app(
        {
            "TESTING": True,
            "SECRET_KEY": "segredo-de-teste",
            "DATABASE": str(tmp_path / "test.sqlite3"),
        }
    )
    with application.app_context():
        seed_database()
    yield application


@pytest.fixture()
def client(app):
    return app.test_client()


class AuthActions:
    def __init__(self, client):
        self.client = client

    def login(self, email="admin@civisense.local", password="CiviSense2026!"):
        self.client.get("/login")
        with self.client.session_transaction() as session:
            token = session["csrf_token"]
        response = self.client.post(
            "/login",
            data={"email": email, "password": password, "csrf_token": token},
        )
        return response

    def csrf(self):
        with self.client.session_transaction() as session:
            return session["csrf_token"]

    def logout(self):
        return self.client.post("/logout", data={"csrf_token": self.csrf()})


@pytest.fixture()
def auth(client):
    return AuthActions(client)


@pytest.fixture()
def valid_occurrence():
    return {
        "title": "Semáforo apagado em cruzamento",
        "description": "O equipamento está apagado e exige atenção de motoristas e pedestres.",
        "category": "lighting",
        "neighborhood": "Centro",
        "severity": "high",
        "status": "open",
        "address": "Rua do Príncipe, próximo ao cruzamento central",
        "latitude": -26.3044,
        "longitude": -48.8464,
        "happened_at": "2026-08-08T08:30:00-03:00",
        "website": "",
    }
