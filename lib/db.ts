import Database from "better-sqlite3";
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, resolve } from "node:path";

import { SEED_OCCURRENCES } from "@/lib/seed-data";

const globalForDatabase = globalThis as unknown as {
  civisenseDatabase?: Database.Database;
};

function resolveDatabasePath(): string {
  const configuredPath = process.env.CIVISENSE_DATABASE_PATH?.trim();
  if (!configuredPath) {
    if (process.env.VERCEL === "1") {
      return resolve(tmpdir(), "civisense.db");
    }
    return resolve(process.cwd(), "data", "civisense.db");
  }

  return isAbsolute(configuredPath) ? configuredPath : resolve(process.cwd(), configuredPath);
}

function createSchema(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS occurrences (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      neighborhood TEXT NOT NULL,
      address TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      reporter_name TEXT NOT NULL DEFAULT 'Cidadão anônimo',
      happened_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1))
    );

    CREATE TABLE IF NOT EXISTS occurrence_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      occurrence_id TEXT NOT NULL,
      status TEXT NOT NULL,
      note TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (occurrence_id) REFERENCES occurrences(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_occurrences_happened_at
      ON occurrences(happened_at DESC);
    CREATE INDEX IF NOT EXISTS idx_occurrences_filters
      ON occurrences(neighborhood, category, severity, status);
    CREATE INDEX IF NOT EXISTS idx_history_occurrence
      ON occurrence_history(occurrence_id, created_at ASC);
  `);
}

function seedDatabase(database: Database.Database): void {
  const count = database.prepare("SELECT COUNT(*) AS count FROM occurrences").get() as {
    count: number;
  };

  if (count.count > 0) {
    return;
  }

  const insertOccurrence = database.prepare(`
    INSERT INTO occurrences (
      id, title, description, category, severity, status, neighborhood, address,
      latitude, longitude, reporter_name, happened_at, created_at, updated_at, is_demo
    ) VALUES (
      @id, @title, @description, @category, @severity, @status, @neighborhood, @address,
      @latitude, @longitude, @reporterName, @happenedAt, @createdAt, @updatedAt, 1
    )
  `);

  const insertHistory = database.prepare(`
    INSERT INTO occurrence_history (occurrence_id, status, note, created_at)
    VALUES (@occurrenceId, @status, @note, @createdAt)
  `);

  const seed = database.transaction(() => {
    for (const occurrence of SEED_OCCURRENCES) {
      insertOccurrence.run(occurrence);
      insertHistory.run({
        occurrenceId: occurrence.id,
        status: "open",
        note: "Ocorrência demonstrativa registrada na plataforma.",
        createdAt: occurrence.createdAt,
      });

      if (occurrence.status === "in_review") {
        insertHistory.run({
          occurrenceId: occurrence.id,
          status: "in_review",
          note: "Status demonstrativo atualizado para análise.",
          createdAt: occurrence.updatedAt,
        });
      }

      if (occurrence.status === "resolved") {
        insertHistory.run({
          occurrenceId: occurrence.id,
          status: "in_review",
          note: "Status demonstrativo atualizado para análise.",
          createdAt: occurrence.createdAt,
        });
        insertHistory.run({
          occurrenceId: occurrence.id,
          status: "resolved",
          note: "Cenário demonstrativo marcado como resolvido.",
          createdAt: occurrence.updatedAt,
        });
      }
    }
  });

  seed();
}

function openDatabase(): Database.Database {
  const databasePath = resolveDatabasePath();
  const databaseDirectory = dirname(databasePath);

  if (!existsSync(databaseDirectory)) {
    mkdirSync(databaseDirectory, { recursive: true });
  }

  const database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.pragma("busy_timeout = 5000");
  createSchema(database);
  seedDatabase(database);
  return database;
}

export function getDatabase(): Database.Database {
  if (!globalForDatabase.civisenseDatabase) {
    globalForDatabase.civisenseDatabase = openDatabase();
  }

  return globalForDatabase.civisenseDatabase;
}

export function getDatabasePath(): string {
  return resolveDatabasePath();
}

export function getDatabaseMode(): "persistent" | "ephemeral" {
  return process.env.VERCEL === "1" && dirname(resolveDatabasePath()) === resolve(tmpdir())
    ? "ephemeral"
    : "persistent";
}

export function closeDatabase(): void {
  const database = globalForDatabase.civisenseDatabase;
  if (database?.open) {
    database.close();
  }
  globalForDatabase.civisenseDatabase = undefined;
}
