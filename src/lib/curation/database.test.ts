import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";
import {
  claimCurationRefresh,
  getLastRefreshAt,
  getRecentCurationNews,
  markCurationOutdated,
  releaseCurationRefresh,
  reviewCurationNews,
  saveCurationRefresh,
} from "./database";
import type { CuratedNewsItem } from "./validation";

const tempDirectories: string[] = [];

afterEach(() => {
  for (const directory of tempDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("local curation SQLite storage", () => {
  it("persists source-linked city news and refresh timestamps", () => {
    const directory = mkdtempSync(join(tmpdir(), "townza-curation-"));
    tempDirectories.push(directory);
    const databasePath = join(directory, "curation.sqlite");
    const refreshedAt = "2026-12-23T10:00:00.000Z";
    const item: CuratedNewsItem & { inputHash: string } = {
      id: "news-1",
      city: "siliguri",
      title: "Siliguri civic update",
      summary: "A source-linked summary.",
      category: "City updates",
      publishedAt: "2026-12-23T09:00:00.000Z",
      sourceName: "Siliguri Times",
      sourceUrl: "https://siliguritimes.com/news/story",
      cityEvidence: "Siliguri civic",
      inputHash: "input-v1",
    };

    expect(claimCurationRefresh("siliguri", "token-1", new Date(refreshedAt), 3 * 60 * 60 * 1000, databasePath)).toBe("claimed");
    expect(claimCurationRefresh("siliguri", "token-2", new Date(refreshedAt), 3 * 60 * 60 * 1000, databasePath)).toBe("busy");
    saveCurationRefresh("siliguri", [item], [], refreshedAt, 1, "token-1", databasePath);
    releaseCurationRefresh("siliguri", "token-1", databasePath);

    expect(getLastRefreshAt("siliguri", databasePath)).toBe(refreshedAt);
    expect(getRecentCurationNews("siliguri", "2026-12-23T00:00:00.000Z", databasePath)).toMatchObject([
      { id: item.id, title: item.title, sourceUrl: item.sourceUrl, reviewStatus: "pending" },
    ]);
    expect(getRecentCurationNews("mumbai", "2026-12-23T00:00:00.000Z", databasePath)).toEqual([]);
    expect(reviewCurationNews("mumbai", item.id, "approved", refreshedAt, "2026-12-23T00:00:00.000Z", databasePath)).toBe(false);
    expect(reviewCurationNews("siliguri", item.id, "approved", refreshedAt, "2026-12-24T00:00:00.000Z", databasePath)).toBe(false);
    expect(reviewCurationNews("siliguri", item.id, "approved", refreshedAt, "2026-12-23T00:00:00.000Z", databasePath)).toBe(true);
    expect(getRecentCurationNews("siliguri", "2026-12-23T00:00:00.000Z", databasePath)[0].reviewStatus).toBe("approved");
    expect(reviewCurationNews("siliguri", item.id, "pending", refreshedAt, "2026-12-23T00:00:00.000Z", databasePath)).toBe(true);
    expect(reviewCurationNews("siliguri", item.id, "rejected", refreshedAt, "2026-12-23T00:00:00.000Z", databasePath)).toBe(true);
    expect(reviewCurationNews("siliguri", item.id, "approved", refreshedAt, "2026-12-23T00:00:00.000Z", databasePath)).toBe(false);
    expect(reviewCurationNews("siliguri", item.id, "pending", refreshedAt, "2026-12-23T00:00:00.000Z", databasePath)).toBe(true);
    expect(reviewCurationNews("siliguri", item.id, "approved", refreshedAt, "2026-12-23T00:00:00.000Z", databasePath)).toBe(true);
    markCurationOutdated("siliguri", [item.id], databasePath);
    expect(reviewCurationNews("siliguri", item.id, "approved", refreshedAt, "2026-12-23T00:00:00.000Z", databasePath)).toBe(false);
    expect(getRecentCurationNews("siliguri", "2026-12-23T00:00:00.000Z", databasePath)[0].reviewStatus).toBe("outdated");
    expect(claimCurationRefresh("siliguri", "token-3", new Date(refreshedAt), 3 * 60 * 60 * 1000, databasePath)).toBe("cooldown");
  });

  it("migrates existing stories into pending review without deleting them", () => {
    const directory = mkdtempSync(join(tmpdir(), "townza-curation-"));
    tempDirectories.push(directory);
    const databasePath = join(directory, "curation.sqlite");
    const old = new DatabaseSync(databasePath);
    old.exec(`
      CREATE TABLE curation_news (
        id TEXT PRIMARY KEY, city TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL,
        category TEXT NOT NULL, published_at TEXT NOT NULL, source_name TEXT NOT NULL,
        source_url TEXT NOT NULL, city_evidence TEXT NOT NULL, last_curated_at TEXT NOT NULL,
        UNIQUE(city, source_url)
      );
      INSERT INTO curation_news VALUES (
        'legacy', 'siliguri', 'Siliguri news', 'Old summary', 'City updates',
        '2026-12-23T09:00:00.000Z', 'Publisher', 'https://example.com/story',
        'Siliguri', '2026-12-23T10:00:00.000Z'
      );
    `);
    old.close();

    expect(getRecentCurationNews("siliguri", "2026-12-23T00:00:00.000Z", databasePath))
      .toMatchObject([{ id: "legacy", reviewStatus: "pending", inputHash: null }]);
  });
});
