from __future__ import annotations

import sqlite3


OCCURRENCE_SELECT = """
    SELECT
        o.id, o.title, o.description, o.severity, o.status, o.address,
        o.latitude, o.longitude, o.happened_at, o.created_at, o.updated_at,
        o.created_by, c.slug AS category, c.name AS category_name,
        c.color AS category_color, n.name AS neighborhood,
        COALESCE(u.name, 'Cidadão anônimo') AS reporter_name
    FROM occurrences AS o
    JOIN categories AS c ON c.id = o.category_id
    JOIN neighborhoods AS n ON n.id = o.neighborhood_id
    LEFT JOIN users AS u ON u.id = o.created_by
"""


def row_to_dict(row: sqlite3.Row | None) -> dict | None:
    return dict(row) if row is not None else None


def escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


class UserRepository:
    def __init__(self, database: sqlite3.Connection):
        self.database = database

    def get_by_id(self, user_id: int | None) -> dict | None:
        if user_id is None:
            return None
        row = self.database.execute(
            "SELECT id, name, email, password_hash, role, created_at FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        return row_to_dict(row)

    def get_by_email(self, email: str) -> dict | None:
        row = self.database.execute(
            "SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ? COLLATE NOCASE",
            (email,),
        ).fetchone()
        return row_to_dict(row)


class OccurrenceRepository:
    def __init__(self, database: sqlite3.Connection):
        self.database = database

    def list(self, filters: dict[str, str] | None = None) -> list[dict]:
        filters = filters or {}
        conditions: list[str] = []
        parameters: list[object] = []

        search = filters.get("search", "").strip()
        if search:
            value = f"%{escape_like(search)}%"
            conditions.append(
                "(o.title LIKE ? ESCAPE '\\' OR o.description LIKE ? ESCAPE '\\' OR o.address LIKE ? ESCAPE '\\')"
            )
            parameters.extend((value, value, value))

        mappings = {
            "category": "c.slug",
            "neighborhood": "n.name",
            "severity": "o.severity",
            "status": "o.status",
        }
        for key, column in mappings.items():
            value = filters.get(key, "").strip()
            if value and value != "all":
                conditions.append(f"{column} = ?")
                parameters.append(value)

        if filters.get("start_date"):
            conditions.append("date(CASE WHEN length(o.happened_at) IN (16, 19) THEN o.happened_at || '-03:00' ELSE o.happened_at END, '-3 hours') >= date(?)")
            parameters.append(filters["start_date"])
        if filters.get("end_date"):
            conditions.append("date(CASE WHEN length(o.happened_at) IN (16, 19) THEN o.happened_at || '-03:00' ELSE o.happened_at END, '-3 hours') <= date(?)")
            parameters.append(filters["end_date"])

        where_clause = f" WHERE {' AND '.join(conditions)}" if conditions else ""
        rows = self.database.execute(
            f"{OCCURRENCE_SELECT}{where_clause} ORDER BY datetime(o.happened_at) DESC, o.id",
            parameters,
        ).fetchall()
        return [dict(row) for row in rows]

    def get(self, occurrence_id: str) -> dict | None:
        row = self.database.execute(
            f"{OCCURRENCE_SELECT} WHERE o.id = ?",
            (occurrence_id,),
        ).fetchone()
        occurrence = row_to_dict(row)
        if not occurrence:
            return None
        history = self.database.execute(
            """
            SELECT h.id, h.status, h.note, h.created_at,
                   COALESCE(u.name, 'Sistema') AS changed_by
            FROM occurrence_history AS h
            LEFT JOIN users AS u ON u.id = h.changed_by
            WHERE h.occurrence_id = ?
            ORDER BY datetime(h.created_at) DESC, h.id DESC
            """,
            (occurrence_id,),
        ).fetchall()
        occurrence["history"] = [dict(item) for item in history]
        return occurrence

    def create(self, occurrence_id: str, data: dict, user_id: int) -> dict:
        category_id = self.category_id(data["category"])
        neighborhood_id = self.neighborhood_id(data["neighborhood"])
        self.database.execute(
            """
            INSERT INTO occurrences (
                id, title, description, category_id, neighborhood_id, severity,
                status, address, latitude, longitude, happened_at, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                occurrence_id,
                data["title"],
                data["description"],
                category_id,
                neighborhood_id,
                data["severity"],
                data["status"],
                data["address"],
                data["latitude"],
                data["longitude"],
                data["happened_at"],
                user_id,
            ),
        )
        self.add_history(
            occurrence_id,
            data["status"],
            "Ocorrência registrada pela comunidade.",
            user_id,
        )
        return self.get(occurrence_id)

    def update(self, occurrence_id: str, data: dict, user_id: int, note: str) -> dict | None:
        current = self.get(occurrence_id)
        if not current:
            return None
        category_id = self.category_id(data["category"])
        neighborhood_id = self.neighborhood_id(data["neighborhood"])
        self.database.execute(
            """
            UPDATE occurrences
            SET title = ?, description = ?, category_id = ?, neighborhood_id = ?,
                severity = ?, status = ?, address = ?, latitude = ?, longitude = ?,
                happened_at = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (
                data["title"],
                data["description"],
                category_id,
                neighborhood_id,
                data["severity"],
                data["status"],
                data["address"],
                data["latitude"],
                data["longitude"],
                data["happened_at"],
                occurrence_id,
            ),
        )
        if current["status"] != data["status"]:
            self.add_history(occurrence_id, data["status"], note, user_id)
        return self.get(occurrence_id)

    def delete(self, occurrence_id: str) -> bool:
        cursor = self.database.execute("DELETE FROM occurrences WHERE id = ?", (occurrence_id,))
        return cursor.rowcount > 0

    def add_history(self, occurrence_id: str, status: str, note: str, user_id: int) -> None:
        self.database.execute(
            "INSERT INTO occurrence_history (occurrence_id, status, note, changed_by) VALUES (?, ?, ?, ?)",
            (occurrence_id, status, note, user_id),
        )

    def category_id(self, slug: str) -> int:
        row = self.database.execute("SELECT id FROM categories WHERE slug = ?", (slug,)).fetchone()
        if not row:
            raise ValueError("Categoria inválida.")
        return row["id"]

    def neighborhood_id(self, name: str) -> int:
        row = self.database.execute("SELECT id FROM neighborhoods WHERE name = ?", (name,)).fetchone()
        if not row:
            raise ValueError("Bairro inválido.")
        return row["id"]

    def references(self) -> dict[str, list[dict]]:
        categories = self.database.execute(
            "SELECT slug, name, color FROM categories ORDER BY name"
        ).fetchall()
        neighborhoods = self.database.execute(
            "SELECT name, latitude, longitude FROM neighborhoods ORDER BY name"
        ).fetchall()
        return {
            "categories": [dict(row) for row in categories],
            "neighborhoods": [dict(row) for row in neighborhoods],
        }
