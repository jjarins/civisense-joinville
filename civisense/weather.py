from datetime import UTC, datetime, timedelta
from threading import Lock

import requests


WEATHER_CODES = {
    0: "Céu limpo",
    1: "Predominantemente limpo",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Neblina",
    48: "Neblina com geada",
    51: "Garoa leve",
    53: "Garoa moderada",
    55: "Garoa intensa",
    61: "Chuva leve",
    63: "Chuva moderada",
    65: "Chuva forte",
    80: "Pancadas de chuva leves",
    81: "Pancadas de chuva moderadas",
    82: "Pancadas de chuva fortes",
    95: "Trovoadas",
}


class WeatherService:
    """Adapter para a API Open-Meteo com cache curto em memória."""

    _cache: dict | None = None
    _expires_at: datetime | None = None
    _lock = Lock()

    def __init__(self, api_url: str):
        self.api_url = api_url

    def current_joinville(self) -> dict:
        now = datetime.now(UTC)
        with self._lock:
            if type(self)._cache and type(self)._expires_at and type(self)._expires_at > now:
                return {**type(self)._cache, "cached": True}

        response = requests.get(
            self.api_url,
            params={
                "latitude": -26.3044,
                "longitude": -48.8464,
                "current": "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
                "timezone": "America/Sao_Paulo",
            },
            timeout=5,
        )
        response.raise_for_status()
        current = response.json()["current"]
        data = {
            "temperature": current["temperature_2m"],
            "humidity": current["relative_humidity_2m"],
            "precipitation": current["precipitation"],
            "wind_speed": current["wind_speed_10m"],
            "weather_code": current["weather_code"],
            "description": WEATHER_CODES.get(current["weather_code"], "Condição variável"),
            "observed_at": current["time"],
            "source": "Open-Meteo",
            "cached": False,
        }
        with self._lock:
            type(self)._cache = data
            type(self)._expires_at = now + timedelta(minutes=10)
        return data
