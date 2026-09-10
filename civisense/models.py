from dataclasses import asdict, dataclass
from datetime import datetime, timedelta, timezone


JOINVILLE_TIMEZONE = timezone(timedelta(hours=-3))


def local_datetime(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=JOINVILLE_TIMEZONE)
    return parsed.astimezone(JOINVILLE_TIMEZONE)


SEVERITIES = {"low", "moderate", "high", "critical"}
STATUSES = {"open", "in_review", "resolved"}


class ValidationError(ValueError):
    def __init__(self, errors: dict[str, str]):
        super().__init__("Dados inválidos.")
        self.errors = errors


@dataclass(frozen=True)
class OccurrenceData:
    title: str
    description: str
    category: str
    neighborhood: str
    severity: str
    status: str
    address: str
    latitude: float
    longitude: float
    happened_at: str

    @classmethod
    def from_payload(cls, payload: dict, *, partial: bool = False):
        errors: dict[str, str] = {}

        def text(field: str, minimum: int, maximum: int) -> str:
            raw_value = payload.get(field, "")
            value = raw_value.strip() if isinstance(raw_value, str) else ""
            if not partial or field in payload:
                if not minimum <= len(value) <= maximum:
                    errors[field] = f"Informe entre {minimum} e {maximum} caracteres."
            return value

        title = text("title", 5, 90)
        description = text("description", 20, 1000)
        category = text("category", 2, 40)
        neighborhood = text("neighborhood", 2, 80)
        address = text("address", 5, 160)
        severity = str(payload.get("severity", "")).strip()
        status = str(payload.get("status", "open")).strip()
        happened_at = str(payload.get("happened_at", "")).strip()

        if (not partial or "severity" in payload) and severity not in SEVERITIES:
            errors["severity"] = "Gravidade inválida."
        if (not partial or "status" in payload) and status not in STATUSES:
            errors["status"] = "Status inválido."
        if not partial or "happened_at" in payload:
            try:
                if "T" not in happened_at or len(happened_at) < 16:
                    raise ValueError("Informe data e hora.")
                happened_at = local_datetime(happened_at).isoformat()
            except ValueError:
                errors["happened_at"] = "Data e hora inválidas."

        try:
            latitude = float(payload.get("latitude"))
            if not -26.52 <= latitude <= -25.96:
                errors["latitude"] = "Marque um ponto dentro de Joinville."
        except (TypeError, ValueError):
            latitude = 0.0
            if not partial or "latitude" in payload:
                errors["latitude"] = "Latitude inválida."

        try:
            longitude = float(payload.get("longitude"))
            if not -49.15 <= longitude <= -48.58:
                errors["longitude"] = "Marque um ponto dentro de Joinville."
        except (TypeError, ValueError):
            longitude = 0.0
            if not partial or "longitude" in payload:
                errors["longitude"] = "Longitude inválida."

        if errors:
            raise ValidationError(errors)
        return cls(
            title,
            description,
            category,
            neighborhood,
            severity,
            status,
            address,
            latitude,
            longitude,
            happened_at,
        )

    def to_dict(self) -> dict:
        return asdict(self)
