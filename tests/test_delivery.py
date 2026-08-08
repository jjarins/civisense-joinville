import requests

from civisense.weather import WeatherService


def test_jinja_pages_errors_and_standalone_export(client):
    page = client.get("/")
    assert page.status_code == 200
    assert "CiviSense Joinville" in page.get_data(as_text=True)
    assert "filter-form" in page.get_data(as_text=True)

    missing = client.get("/rota-inexistente")
    assert missing.status_code == 404
    assert "Este ponto não está no mapa" in missing.get_data(as_text=True)

    exported = client.get("/export/occurrences.html?status=open")
    html = exported.get_data(as_text=True)
    assert exported.status_code == 200
    assert exported.headers["Content-Disposition"].startswith("attachment;")
    assert "Relatório offline" in html
    assert "local-search" in html
    assert "https://unpkg.com" not in html


def test_security_headers_and_payload_limit(client):
    response = client.get("/")
    assert response.headers["X-Frame-Options"] == "DENY"
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert "frame-ancestors 'none'" in response.headers["Content-Security-Policy"]
    oversized = client.post(
        "/api/occurrences",
        data="x" * 70_000,
        content_type="application/json",
    )
    assert oversized.status_code == 413


def test_weather_integration_success(client, monkeypatch):
    WeatherService._cache = None
    WeatherService._expires_at = None

    class FakeResponse:
        def raise_for_status(self):
            return None

        def json(self):
            return {
                "current": {
                    "temperature_2m": 24.2,
                    "relative_humidity_2m": 78,
                    "precipitation": 0.4,
                    "weather_code": 61,
                    "wind_speed_10m": 8.1,
                    "time": "2026-08-08T11:00",
                }
            }

    monkeypatch.setattr("civisense.weather.requests.get", lambda *args, **kwargs: FakeResponse())
    response = client.get("/api/weather")
    assert response.status_code == 200
    assert response.json["data"]["description"] == "Chuva leve"
    assert response.json["data"]["source"] == "Open-Meteo"


def test_weather_integration_failure_returns_502(client, monkeypatch):
    WeatherService._cache = None
    WeatherService._expires_at = None

    def fail(*args, **kwargs):
        raise requests.Timeout("timeout")

    monkeypatch.setattr("civisense.weather.requests.get", fail)
    response = client.get("/api/weather")
    assert response.status_code == 502
    assert response.json["error"]["message"] == "Clima indisponível no momento."
