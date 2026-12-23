import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { CurationCitySlug } from "../../config/curationCities";
import type { CuratedNewsItem } from "./validation";

export type StoredCurationNews = CuratedNewsItem & {
  lastCuratedAt: string;
  reviewStatus: "pending" | "approved" | "rejected" | "outdated";
  inputHash: string | null;
};

const defaultDatabasePath = process.env.TOWNZA_CURATION_DB_PATH
  ? resolve(process.env.TOWNZA_CURATION_DB_PATH)
  : resolve(process.cwd(), "data", "townza-curation.sqlite");

function openDatabase(databasePath = defaultDatabasePath): DatabaseSync {
  mkdirSync(dirname(databasePath), { recursive: true });
  const database = new DatabaseSync(databasePath);
  database.exec("PRAGMA journal_mode = WAL");
  database.exec("BEGIN IMMEDIATE");
  try {
    database.exec(`
    CREATE TABLE IF NOT EXISTS curation_news (
      id TEXT PRIMARY KEY,
      city TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      category TEXT NOT NULL,
      published_at TEXT NOT NULL,
      source_name TEXT NOT NULL,
      source_url TEXT NOT NULL,
      city_evidence TEXT NOT NULL,
      last_curated_at TEXT NOT NULL,
      UNIQUE(city, source_url)
    );
    CREATE INDEX IF NOT EXISTS curation_news_city_date
      ON curation_news(city, published_at DESC);
    CREATE TABLE IF NOT EXISTS curation_refresh_state (
      city TEXT PRIMARY KEY,
      refreshed_at TEXT NOT NULL,
      source_count INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS curation_refresh_locks (
      city TEXT PRIMARY KEY,
      token TEXT NOT NULL,
      started_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS curation_excluded (
      city TEXT NOT NULL,
      source_key TEXT NOT NULL,
      input_hash TEXT NOT NULL,
      checked_at TEXT NOT NULL,
      PRIMARY KEY(city, source_key)
    );
    `);
    const columns = database.prepare("PRAGMA table_info(curation_news)").all().map(row => row.name);
    if (!columns.includes("review_status")) {
      database.exec("ALTER TABLE curation_news ADD COLUMN review_status TEXT NOT NULL DEFAULT 'pending'");
    }
    if (!columns.includes("reviewed_at")) {
      database.exec("ALTER TABLE curation_news ADD COLUMN reviewed_at TEXT");
    }
    if (!columns.includes("input_hash")) {
      database.exec("ALTER TABLE curation_news ADD COLUMN input_hash TEXT");
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    database.close();
    throw error;
  }
  return database;
}

export function getLastRefreshAt(city: CurationCitySlug, databasePath?: string): string | null {
  const database = openDatabase(databasePath);
  try {
    const row = database.prepare(
      "SELECT refreshed_at FROM curation_refresh_state WHERE city = ?",
    ).get(city);
    return typeof row?.refreshed_at === "string" ? row.refreshed_at : null;
  } finally {
    database.close();
  }
}

export function getRecentCurationNews(
  city: CurationCitySlug,
  since: string,
  databasePath?: string,
): StoredCurationNews[] {
  const database = openDatabase(databasePath);
  try {
    const rows = database.prepare(`
      SELECT id, city, title, summary, category, published_at, source_name,
        source_url, city_evidence, last_curated_at, review_status, input_hash
      FROM curation_news
      WHERE city = ? AND published_at >= ?
      ORDER BY published_at DESC
    `).all(city, since);

    return rows.map(row => ({
      id: String(row.id),
      city: String(row.city) as CurationCitySlug,
      title: String(row.title),
      summary: String(row.summary),
      category: String(row.category) as StoredCurationNews["category"],
      publishedAt: String(row.published_at),
      sourceName: String(row.source_name),
      sourceUrl: String(row.source_url),
      cityEvidence: String(row.city_evidence),
      lastCuratedAt: String(row.last_curated_at),
      reviewStatus: String(row.review_status) as StoredCurationNews["reviewStatus"],
      inputHash: typeof row.input_hash === "string" ? row.input_hash : null,
    }));
  } finally {
    database.close();
  }
}

export function saveCurationRefresh(
  city: CurationCitySlug,
  items: readonly (CuratedNewsItem & { inputHash: string })[],
  excluded: readonly { sourceKey: string; inputHash: string }[],
  refreshedAt: string,
  sourceCount: number,
  token: string,
  databasePath?: string,
): void {
  const database = openDatabase(databasePath);
  try {
    database.exec("BEGIN IMMEDIATE");
    const lock = database.prepare("SELECT token FROM curation_refresh_locks WHERE city = ?").get(city);
    if (lock?.token !== token) throw new Error("The city refresh lock expired. Please retry.");
    const upsert = database.prepare(`
      INSERT INTO curation_news (
        id, city, title, summary, category, published_at, source_name,
        source_url, city_evidence, last_curated_at, review_status, input_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        summary = excluded.summary,
        category = excluded.category,
        published_at = excluded.published_at,
        source_name = excluded.source_name,
        source_url = excluded.source_url,
        city_evidence = excluded.city_evidence,
        last_curated_at = excluded.last_curated_at,
        input_hash = excluded.input_hash,
        review_status = 'pending',
        reviewed_at = NULL
    `);

    for (const item of items) {
      upsert.run(
        item.id,
        item.city,
        item.title,
        item.summary,
        item.category,
        item.publishedAt,
        item.sourceName,
        item.sourceUrl,
        item.cityEvidence,
        refreshedAt,
        item.inputHash,
      );
    }

    const saveExcluded = database.prepare(`
      INSERT INTO curation_excluded(city, source_key, input_hash, checked_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(city, source_key) DO UPDATE SET
        input_hash = excluded.input_hash, checked_at = excluded.checked_at
    `);
    for (const entry of excluded) saveExcluded.run(city, entry.sourceKey, entry.inputHash, refreshedAt);

    database.prepare(`
      INSERT INTO curation_refresh_state(city, refreshed_at, source_count)
      VALUES (?, ?, ?)
      ON CONFLICT(city) DO UPDATE SET
        refreshed_at = excluded.refreshed_at,
        source_count = excluded.source_count
    `).run(city, refreshedAt, sourceCount);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  } finally {
    database.close();
  }
}

export function getRecentExclusions(city: CurationCitySlug, since: string, databasePath?: string): Map<string, string> {
  const database = openDatabase(databasePath);
  try {
    const rows = database.prepare(`
      SELECT source_key, input_hash FROM curation_excluded WHERE city = ? AND checked_at >= ?
    `).all(city, since);
    return new Map(rows.map(row => [String(row.source_key), String(row.input_hash)]));
  } finally {
    database.close();
  }
}

export function markCurationOutdated(city: CurationCitySlug, ids: readonly string[], databasePath?: string): void {
  if (!ids.length) return;
  const database = openDatabase(databasePath);
  try {
    const update = database.prepare(`
      UPDATE curation_news SET review_status = 'outdated', reviewed_at = NULL
      WHERE city = ? AND id = ?
    `);
    for (const id of ids) update.run(city, id);
  } finally {
    database.close();
  }
}

export function reviewCurationNews(
  city: CurationCitySlug,
  id: string,
  decision: "approved" | "rejected" | "pending",
  reviewedAt: string,
  since: string,
  databasePath?: string,
): boolean {
  const database = openDatabase(databasePath);
  try {
    const result = database.prepare(`
      UPDATE curation_news SET review_status = ?, reviewed_at = ?
      WHERE city = ? AND id = ? AND published_at >= ?
        AND ((? IN ('approved', 'rejected') AND review_status = 'pending')
          OR (? = 'pending' AND review_status IN ('approved', 'rejected')))
    `).run(decision, decision === "pending" ? null : reviewedAt, city, id, since, decision, decision);
    return result.changes === 1;
  } finally {
    database.close();
  }
}

export function claimCurationRefresh(
  city: CurationCitySlug,
  token: string,
  now: Date,
  cooldownMs: number,
  databasePath?: string,
): "claimed" | "cooldown" | "busy" {
  const database = openDatabase(databasePath);
  try {
    database.exec("BEGIN IMMEDIATE");
    const last = database.prepare("SELECT refreshed_at FROM curation_refresh_state WHERE city = ?").get(city);
    const lastTime = typeof last?.refreshed_at === "string" ? Date.parse(last.refreshed_at) : NaN;
    if (Number.isFinite(lastTime) && now.getTime() - lastTime < cooldownMs) {
      database.exec("COMMIT");
      return "cooldown";
    }

    const lock = database.prepare("SELECT started_at FROM curation_refresh_locks WHERE city = ?").get(city);
    const lockTime = typeof lock?.started_at === "string" ? Date.parse(lock.started_at) : NaN;
    if (Number.isFinite(lockTime) && now.getTime() - lockTime < 120_000) {
      database.exec("COMMIT");
      return "busy";
    }

    database.prepare(`
      INSERT INTO curation_refresh_locks(city, token, started_at) VALUES (?, ?, ?)
      ON CONFLICT(city) DO UPDATE SET token = excluded.token, started_at = excluded.started_at
    `).run(city, token, now.toISOString());
    database.exec("COMMIT");
    return "claimed";
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  } finally {
    database.close();
  }
}

export function releaseCurationRefresh(city: CurationCitySlug, token: string, databasePath?: string): void {
  const database = openDatabase(databasePath);
  try {
    database.prepare("DELETE FROM curation_refresh_locks WHERE city = ? AND token = ?").run(city, token);
  } finally {
    database.close();
  }
}
