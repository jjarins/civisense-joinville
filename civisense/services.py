from collections import Counter
from uuid import uuid4

from civisense.models import OccurrenceData, ValidationError
from civisense.repositories import OccurrenceRepository


class OccurrenceService:
    """Camada de serviço: concentra regras de negócio fora das rotas HTTP."""

    def __init__(self, repository: OccurrenceRepository):
        self.repository = repository

    def list_with_summary(self, filters: dict[str, str]) -> dict:
        occurrences = self.repository.list(filters)
        return {"occurrences": occurrences, "summary": self.build_summary(occurrences)}

    def get(self, occurrence_id: str) -> dict | None:
        return self.repository.get(occurrence_id)

    def create(self, payload: dict, user_id: int) -> dict:
        data = OccurrenceData.from_payload({**payload, "status": "open"}).to_dict()
        self.validate_references(data)
        occurrence = self.repository.create(str(uuid4()), data, user_id)
        self.repository.database.commit()
        return occurrence

    def update(self, occurrence_id: str, payload: dict, user_id: int) -> dict | None:
        current = self.repository.get(occurrence_id)
        if not current:
            return None
        merged = {
            "title": payload.get("title", current["title"]),
            "description": payload.get("description", current["description"]),
            "category": payload.get("category", current["category"]),
            "neighborhood": payload.get("neighborhood", current["neighborhood"]),
            "severity": payload.get("severity", current["severity"]),
            "status": payload.get("status", current["status"]),
            "address": payload.get("address", current["address"]),
            "latitude": payload.get("latitude", current["latitude"]),
            "longitude": payload.get("longitude", current["longitude"]),
            "happened_at": payload.get("happened_at", current["happened_at"]),
        }
        data = OccurrenceData.from_payload(merged).to_dict()
        self.validate_references(data)
        note = str(payload.get("note", "Status atualizado pela administração.")).strip()
        if not 3 <= len(note) <= 300:
            raise ValidationError({"note": "Informe uma observação entre 3 e 300 caracteres."})
        occurrence = self.repository.update(occurrence_id, data, user_id, note)
        self.repository.database.commit()
        return occurrence

    def delete(self, occurrence_id: str) -> bool:
        deleted = self.repository.delete(occurrence_id)
        self.repository.database.commit()
        return deleted

    def validate_references(self, data: dict) -> None:
        errors: dict[str, str] = {}
        try:
            self.repository.category_id(data["category"])
        except ValueError:
            errors["category"] = "Categoria não cadastrada."
        try:
            self.repository.neighborhood_id(data["neighborhood"])
        except ValueError:
            errors["neighborhood"] = "Bairro não cadastrado."
        if errors:
            raise ValidationError(errors)

    @staticmethod
    def build_summary(occurrences: list[dict]) -> dict:
        status_counts = Counter(item["status"] for item in occurrences)
        category_counts = Counter(item["category_name"] for item in occurrences)
        neighborhood_counts = Counter(item["neighborhood"] for item in occurrences)
        return {
            "total": len(occurrences),
            "open": status_counts["open"],
            "in_review": status_counts["in_review"],
            "resolved": status_counts["resolved"],
            "critical": sum(item["severity"] == "critical" for item in occurrences),
            "categories": [
                {"label": label, "count": count}
                for label, count in category_counts.most_common()
            ],
            "neighborhoods": [
                {"label": label, "count": count}
                for label, count in neighborhood_counts.most_common(5)
            ],
        }
