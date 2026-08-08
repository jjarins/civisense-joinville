from functools import wraps
from urllib.parse import urljoin, urlparse

from flask import (
    Blueprint,
    flash,
    g,
    jsonify,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from werkzeug.security import check_password_hash

from civisense.db import get_db
from civisense.repositories import UserRepository
from civisense.security import csrf_protect, csrf_token, rotate_csrf_token


auth_bp = Blueprint("auth", __name__)


def is_safe_redirect(target: str) -> bool:
    host_url = urlparse(request.host_url)
    redirect_url = urlparse(urljoin(request.host_url, target))
    return redirect_url.scheme in {"http", "https"} and host_url.netloc == redirect_url.netloc


@auth_bp.before_app_request
def load_logged_in_user() -> None:
    user_id = session.get("user_id")
    g.user = UserRepository(get_db()).get_by_id(user_id) if user_id else None


@auth_bp.app_context_processor
def inject_auth_context() -> dict:
    return {"csrf_token": csrf_token()}


@auth_bp.route("/login", methods=("GET", "POST"))
def login():
    if g.user:
        return redirect(url_for("pages.index"))

    if request.method == "POST":
        sent_token = request.form.get("csrf_token", "")
        if sent_token != session.get("csrf_token"):
            flash("A sessão expirou. Tente novamente.", "error")
            return render_template("auth/login.html"), 403

        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        user = UserRepository(get_db()).get_by_email(email)

        if not user or not check_password_hash(user["password_hash"], password):
            flash("E-mail ou senha incorretos.", "error")
            return render_template("auth/login.html"), 401

        session.clear()
        session["user_id"] = user["id"]
        rotate_csrf_token()
        next_url = request.args.get("next", "")
        if next_url and is_safe_redirect(next_url):
            return redirect(next_url)
        return redirect(url_for("pages.index"))

    return render_template("auth/login.html")


@auth_bp.post("/logout")
@csrf_protect
def logout():
    session.clear()
    return redirect(url_for("pages.index"))


def login_required(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if g.user is None:
            return redirect(url_for("auth.login", next=request.full_path))
        return view(*args, **kwargs)

    return wrapped_view


def admin_required(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if g.user is None:
            return redirect(url_for("auth.login", next=request.full_path))
        if g.user["role"] != "admin":
            return render_template("errors/403.html"), 403
        return view(*args, **kwargs)

    return wrapped_view


def api_login_required(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if g.user is None:
            return jsonify(error={"message": "Faça login para continuar."}), 401
        return view(*args, **kwargs)

    return wrapped_view


def api_admin_required(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if g.user is None:
            return jsonify(error={"message": "Faça login para continuar."}), 401
        if g.user["role"] != "admin":
            return jsonify(error={"message": "Acesso restrito a administradores."}), 403
        return view(*args, **kwargs)

    return wrapped_view
