import os
import secrets
from pathlib import Path

from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
RUNTIME_DIR = Path("/tmp/civisense") if os.environ.get("VERCEL") else BASE_DIR / "instance"


class Config:
    INSTANCE_DIR = RUNTIME_DIR
    SECRET_KEY = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
    DATABASE = os.environ.get(
        "CIVISENSE_DATABASE_PATH",
        str(RUNTIME_DIR / "civisense.sqlite3"),
    )
    WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast"
    JSON_SORT_KEYS = False
    MAX_CONTENT_LENGTH = 64 * 1024
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"
    SESSION_COOKIE_SECURE = os.environ.get("FLASK_ENV") == "production" or bool(os.environ.get("VERCEL"))
