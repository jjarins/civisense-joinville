import sqlite3

import requests
from flask import Blueprint, current_app, g, jsonify, request

from civisense.auth import api_admin_required, api_login_required
from civisense.db import get_db
from civisense.models import ValidationError
from civisense.repositories import OccurrenceRepository
from civisense.security import csrf_protect
from civisense.services import OccurrenceService
from civisense.weather import WeatherService


api_bp = Blueprint("api", __name__)


def occurrence_service() -> OccurrenceService:
    return OccurrenceService(OccurrenceRepository(get_db()))


def requested_filters() -> dict[str, str]:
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


def json_payload() -> dict:
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        raise ValidationError({"body": "Envie um objeto JSON válido."})
    if str(payload.get("website", "")).strip():
        raise ValidationError({"body": "Não foi possível validar o envio."})
    return payload


@api_bp.get("/health")
def health():
    get_db().execute("SELECT 1").fetchone()
    return jsonify(status="healthy", service="civisense-joinville", database="sqlite")


@api_bp.get("/references")
def references():
    return jsonify(data=OccurrenceRepository(get_db()).references())


@api_bp.get("/occurrences")
def list_occurrences():
    return jsonify(data=occurrence_service().list_with_summary(requested_filters()))


@api_bp.get("/occurrences/<occurrence_id>")
def get_occurrence(occurrence_id: str):
    occurrence = occurrence_service().get(occurrence_id)
    if not occurrence:
        return jsonify(error={"message": "Ocorrência não encontrada."}), 404
    return jsonify(data=occurrence)


@api_bp.post("/occurrences")
@api_login_required
@csrf_protect
def create_occurrence():
    try:
        occurrence = occurrence_service().create(json_payload(), g.user["id"])
    except ValidationError as error:
        return jsonify(error={"message": "Revise os campos informados.", "fields": error.errors}), 422
    except sqlite3.IntegrityError:
        current_app.logger.exception("Falha de integridade ao cadastrar ocorrência")
        return jsonify(error={"message": "Não foi possível salvar os dados."}), 409
    current_app.logger.info("Ocorrência %s criada pelo usuário %s", occurrence["id"], g.user["id"])
    return jsonify(data=occurrence), 201


@api_bp.put("/occurrences/<occurrence_id>")
@api_admin_required
@csrf_protect
def update_occurrence(occurrence_id: str):
    try:
        occurrence = occurrence_service().update(occurrence_id, json_payload(), g.user["id"])
    except ValidationError as error:
        return jsonify(error={"message": "Revise os campos informados.", "fields": error.errors}), 422
    if not occurrence:
        return jsonify(error={"message": "Ocorrência não encontrada."}), 404
    current_app.logger.info("Ocorrência %s atualizada pelo administrador %s", occurrence_id, g.user["id"])
    return jsonify(data=occurrence)


@api_bp.delete("/occurrences/<occurrence_id>")
@api_admin_required
@csrf_protect
def delete_occurrence(occurrence_id: str):
    deleted = occurrence_service().delete(occurrence_id)
    if not deleted:
        return jsonify(error={"message": "Ocorrência não encontrada."}), 404
    current_app.logger.info("Ocorrência %s excluída pelo administrador %s", occurrence_id, g.user["id"])
    return "", 204


@api_bp.get("/weather")
def weather():
    try:
        data = WeatherService(current_app.config["WEATHER_API_URL"]).current_joinville()
        return jsonify(data=data)
    except (requests.RequestException, KeyError, TypeError, ValueError):
        current_app.logger.warning("Open-Meteo indisponível", exc_info=True)
        return jsonify(error={"message": "Clima indisponível no momento."}), 502
