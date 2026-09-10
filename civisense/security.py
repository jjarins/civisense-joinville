import secrets
from functools import wraps
from hmac import compare_digest

from flask import abort, jsonify, request, session


def csrf_token() -> str:
    token = session.get("csrf_token")
    if not token:
        token = secrets.token_urlsafe(32)
        session["csrf_token"] = token
    return token


def rotate_csrf_token() -> str:
    token = secrets.token_urlsafe(32)
    session["csrf_token"] = token
    return token


def csrf_protect(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        sent_token = request.headers.get("X-CSRF-Token") or request.form.get("csrf_token", "")
        stored_token = session.get("csrf_token", "")
        if not stored_token or not compare_digest(stored_token.encode(), sent_token.encode()):
            if request.path.startswith("/api/"):
                return jsonify(error={"message": "Token de segurança inválido."}), 403
            abort(403)
        return view(*args, **kwargs)

    return wrapped_view
