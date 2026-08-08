from datetime import UTC, datetime, timedelta

from werkzeug.security import generate_password_hash

from civisense import create_app
from civisense.db import get_db, init_db


CATEGORIES = [
    ("flooding", "Alagamento", "#0369a1"),
    ("pothole", "Buraco na via", "#b45309"),
    ("fallen_tree", "Árvore caída", "#15803d"),
    ("lighting", "Iluminação pública", "#7c3aed"),
    ("road_block", "Via interditada", "#be123c"),
    ("landslide", "Deslizamento", "#9a3412"),
    ("other", "Outro", "#475569"),
]

NEIGHBORHOODS = [
    ("América", -26.2884, -48.8507),
    ("Aventureiro", -26.2486, -48.8314),
    ("Bucarein", -26.3144, -48.8442),
    ("Centro", -26.3049, -48.8488),
    ("Costa e Silva", -26.2657, -48.8738),
    ("Guanabara", -26.3226, -48.8372),
    ("Iririú", -26.2747, -48.8172),
    ("Morro do Meio", -26.2963, -48.9141),
    ("Nova Brasília", -26.3317, -48.9068),
    ("Paranaguamirim", -26.3867, -48.8461),
    ("Vila Nova", -26.2837, -48.9304),
]

OCCURRENCES = [
    ("demo-centro-alagamento", "Acúmulo de água em via central", "Água acumulada ocupa parte da pista e exige redução de velocidade.", "flooding", "Centro", "high", "in_review", "Região central, próximo ao terminal", -26.3049, -48.8488, 1),
    ("demo-guanabara-buraco", "Buraco reduz faixa de circulação", "Pavimento danificado próximo ao bordo da pista oferece risco para ciclistas.", "pothole", "Guanabara", "moderate", "open", "Rua de acesso ao bairro", -26.3226, -48.8372, 2),
    ("demo-vila-nova-arvore", "Galhos bloqueiam parte da calçada", "Queda de galhos após vento forte mantém passagem estreita para pedestres.", "fallen_tree", "Vila Nova", "moderate", "resolved", "Próximo à praça do bairro", -26.2837, -48.9304, 3),
    ("demo-aventureiro-iluminacao", "Trecho sem iluminação noturna", "Três pontos de luz apagados em sequência reduzem a visibilidade de pedestres.", "lighting", "Aventureiro", "low", "open", "Via principal do bairro", -26.2486, -48.8314, 4),
    ("demo-costa-silva-interdicao", "Desvio temporário na circulação", "Bloqueio parcial direciona veículos para uma rua lateral do bairro.", "road_block", "Costa e Silva", "high", "in_review", "Próximo ao acesso industrial", -26.2657, -48.8738, 5),
    ("demo-morro-meio-deslizamento", "Solo deslocado junto ao acostamento", "Pequeno deslocamento de solo exige atenção e avaliação presencial especializada.", "landslide", "Morro do Meio", "critical", "open", "Trecho de encosta", -26.2963, -48.9141, 6),
    ("demo-bucarein-alagamento", "Poça extensa próxima à travessia", "Drenagem lenta dificulta o acesso de pedestres à calçada e à faixa de segurança.", "flooding", "Bucarein", "moderate", "resolved", "Travessia próxima ao comércio", -26.3144, -48.8442, 7),
    ("demo-nova-brasilia-interdicao", "Faixa lateral temporariamente bloqueada", "Material na pista exige mudança antecipada de trajetória dos motoristas.", "road_block", "Nova Brasília", "low", "open", "Ligação com a BR-101", -26.3317, -48.9068, 8),
]


def seed_database() -> None:
    database = get_db()
    init_db()

    database.executemany(
        "INSERT OR IGNORE INTO categories (slug, name, color) VALUES (?, ?, ?)",
        CATEGORIES,
    )
    database.executemany(
        "INSERT OR IGNORE INTO neighborhoods (name, latitude, longitude) VALUES (?, ?, ?)",
        NEIGHBORHOODS,
    )
    database.executemany(
        "INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
        [
            ("Administrador CiviSense", "admin@civisense.local", generate_password_hash("CiviSense2026!"), "admin"),
            ("Morador de demonstração", "morador@civisense.local", generate_password_hash("Morador2026!"), "citizen"),
        ],
    )

    category_ids = {row["slug"]: row["id"] for row in database.execute("SELECT id, slug FROM categories")}
    neighborhood_ids = {row["name"]: row["id"] for row in database.execute("SELECT id, name FROM neighborhoods")}
    admin_id = database.execute("SELECT id FROM users WHERE email = ?", ("admin@civisense.local",)).fetchone()["id"]
    base_time = datetime.now(UTC).replace(microsecond=0)

    for item in OCCURRENCES:
        occurrence_id, title, description, category, neighborhood, severity, status, address, latitude, longitude, days_ago = item
        happened_at = (base_time - timedelta(days=days_ago)).isoformat()
        database.execute(
            """
            INSERT OR IGNORE INTO occurrences (
                id, title, description, category_id, neighborhood_id, severity,
                status, address, latitude, longitude, happened_at, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                occurrence_id,
                title,
                description,
                category_ids[category],
                neighborhood_ids[neighborhood],
                severity,
                status,
                address,
                latitude,
                longitude,
                happened_at,
                admin_id,
            ),
        )
        if database.execute("SELECT changes()").fetchone()[0]:
            database.execute(
                "INSERT INTO occurrence_history (occurrence_id, status, note, changed_by) VALUES (?, ?, ?, ?)",
                (occurrence_id, status, "Registro demonstrativo incluído na base inicial.", admin_id),
            )

    database.commit()


if __name__ == "__main__":
    application = create_app()
    with application.app_context():
        seed_database()
    print("Banco de demonstração preparado com sucesso.")
