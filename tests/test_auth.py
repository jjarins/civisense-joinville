from werkzeug.security import check_password_hash

from civisense.db import get_db


def test_password_is_hashed(app):
    with app.app_context():
        user = get_db().execute(
            "SELECT password_hash FROM users WHERE email = ?",
            ("admin@civisense.local",),
        ).fetchone()
        assert user["password_hash"] != "CiviSense2026!"
        assert check_password_hash(user["password_hash"], "CiviSense2026!")


def test_login_logout_and_protected_admin(client, auth):
    assert client.get("/admin").status_code == 302
    response = auth.login()
    assert response.status_code == 302
    assert response.headers["Location"].endswith("/")
    assert client.get("/admin").status_code == 200
    assert auth.logout().status_code == 302
    assert client.get("/admin").status_code == 302


def test_invalid_login_is_rejected(client, auth):
    response = auth.login(password="senha-incorreta")
    assert response.status_code == 401
    assert "E-mail ou senha incorretos" in response.get_data(as_text=True)


def test_citizen_cannot_open_admin(client, auth):
    auth.login("morador@civisense.local", "Morador2026!")
    response = client.get("/admin")
    assert response.status_code == 403
    assert "Acesso restrito" in response.get_data(as_text=True)
