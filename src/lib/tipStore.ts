import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { CityTip, TipKind } from "./cityTips";

export type StoredTip = CityTip & { id: number; city: string; createdAt: string };

function openTips(): DatabaseSync {
  const path = resolve(process.env.TOWNZA_TIPS_DB_PATH ?? "data/townza-tips.sqlite");
  mkdirSync(dirname(path), { recursive: true });
  const database = new DatabaseSync(path);
  database.exec(`
    CREATE TABLE IF NOT EXISTS city_tips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      city TEXT NOT NULL,
      kind TEXT NOT NULL,
      what TEXT NOT NULL,
      place TEXT NOT NULL,
      happens TEXT NOT NULL,
      contact TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);
  return database;
}

export function saveTip(city: string, tip: CityTip, createdAt: string): void {
  const database = openTips();
  try {
    database.prepare("INSERT INTO city_tips (city, kind, what, place, happens, contact, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(city, tip.kind, tip.what, tip.where, tip.when, tip.contact, createdAt);
  } finally {
    database.close();
  }
}

export function getRecentTips(limit = 30): StoredTip[] {
  const database = openTips();
  try {
    return database.prepare("SELECT * FROM city_tips ORDER BY id DESC LIMIT ?").all(limit).map(row => ({
      id: Number(row.id),
      city: String(row.city),
      kind: String(row.kind) as TipKind,
      what: String(row.what),
      where: String(row.place),
      when: String(row.happens),
      contact: String(row.contact),
      createdAt: String(row.created_at),
    }));
  } finally {
    database.close();
  }
}
