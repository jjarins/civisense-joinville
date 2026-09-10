import logging
import os
from logging.handlers import RotatingFileHandler
from pathlib import Path

from flask import Flask, abort, jsonify, render_template, request

from civisense.config import Config


def create_app(test_config: dict | None = None) -> Flask:
    app = Flask(
        __name__,
        instance_relative_config=True,
        instance_path=str(Config.INSTANCE_DIR),
    )
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    Path(app.instance_path).mkdir(parents=True, exist_ok=True)

    from civisense import db

    db.init_app(app)
    with app.app_context():
        db.init_db()
        if os.environ.get("VERCEL"):
            from seed import seed_database

            seed_database()

    from civisense.api import api_bp
    from civisense.auth import auth_bp
    from civisense.views import pages_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(api_bp, url_prefix="/api")
    app.register_blueprint(pages_bp)

    configure_logging(app)
    register_error_handlers(app)
    register_security_headers(app)

    @app.before_request
    def reject_oversized_request():
        content_length = request.content_length
        if content_length and content_length > app.config["MAX_CONTENT_LENGTH"]:
            abort(413)

    return app


def configure_logging(app: Flask) -> None:
    if app.testing:
        return
    log_path = Path(app.instance_path) / "logs"
    log_path.mkdir(parents=True, exist_ok=True)
    handler = RotatingFileHandler(
        log_path / "civisense.log",
        maxBytes=500_000,
        backupCount=3,
        encoding="utf-8",
    )
    handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
    handler.setLevel(logging.INFO)
    app.logger.addHandler(handler)
    app.logger.setLevel(logging.INFO)
    app.logger.info("CiviSense iniciado")


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(404)
    def not_found(_error):
        if request.path.startswith("/api/"):
            return jsonify(error={"message": "Recurso não encontrado."}), 404
        return render_template("errors/404.html"), 404

    @app.errorhandler(413)
    def content_too_large(_error):
        if request.path.startswith("/api/"):
            return jsonify(error={"message": "O conteúdo enviado ultrapassa 64 KB."}), 413
        return render_template("errors/413.html"), 413

    @app.errorhandler(500)
    def internal_error(error):
        app.logger.exception("Erro interno não tratado", exc_info=error)
        if request.path.startswith("/api/"):
            return jsonify(error={"message": "Erro interno do servidor."}), 500
        return render_template("errors/500.html"), 500


def register_security_headers(app: Flask) -> None:
    @app.after_request
    def add_headers(response):
        if request.endpoint not in {"static", "pages.offline", "pages.service_worker"}:
            response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(self)"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self' https://unpkg.com; "
            "style-src 'self' 'unsafe-inline' https://unpkg.com; "
            "img-src 'self' data: https://unpkg.com https://*.tile.openstreetmap.org; "
            "connect-src 'self'; font-src 'self'; object-src 'none'; "
            "base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
        )
        return response
