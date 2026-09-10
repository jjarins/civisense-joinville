from datetime import date

from flask import (
    Blueprint,
    Response,
    g,
    make_response,
    render_template,
    request,
    send_from_directory,
)

from civisense.auth import admin_required
from civisense.db import get_db
from civisense.models import local_datetime
from civisense.repositories import OccurrenceRepository
from civisense.services import OccurrenceService


pages_bp = Blueprint("pages", __name__)


@pages_bp.app_template_filter("local_datetime")
def format_local_datetime(value: str) -> str:
    return local_datetime(value).strftime("%d/%m/%Y %H:%M")


def filter_values() -> dict[str, str]:
    return {
        key: request.args.get(key, "").strip()
        for key in (
            "search",
            "category",
            "neighborhood",
            "severity",
            "status",
            "start_date",
            "end_date",
        )
    }


@pages_bp.get("/")
def index():
    references = OccurrenceRepository(get_db()).references()
    return render_template(
        "index.html",
        categories=references["categories"],
        neighborhoods=references["neighborhoods"],
    )


@pages_bp.get("/admin")
@admin_required
def admin():
    references = OccurrenceRepository(get_db()).references()
    return render_template(
        "admin.html",
        categories=references["categories"],
        neighborhoods=references["neighborhoods"],
    )


@pages_bp.get("/export/occurrences.html")
def export_occurrences():
    service = OccurrenceService(OccurrenceRepository(get_db()))
    data = service.list_with_summary(filter_values())
    response = make_response(
        render_template(
            "export.html",
            occurrences=data["occurrences"],
            summary=data["summary"],
            filters=filter_values(),
            generated_on=date.today().strftime("%d/%m/%Y"),
        )
    )
    response.headers["Content-Type"] = "text/html; charset=utf-8"
    response.headers["Content-Disposition"] = (
        f'attachment; filename="civisense-relatorio-{date.today().isoformat()}.html"'
    )
    return response


@pages_bp.get("/offline")
def offline():
    return render_template("offline.html")


@pages_bp.get("/service-worker.js")
def service_worker():
    response: Response = send_from_directory(
        pages_bp.root_path + "/static",
        "service-worker.js",
        mimetype="application/javascript",
    )
    response.headers["Service-Worker-Allowed"] = "/"
    response.headers["Cache-Control"] = "no-cache"
    return response
