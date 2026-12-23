import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RssArticle } from "./rss";

const mocks = vi.hoisted(() => ({
  fetchRssFeed: vi.fn(),
  curateNewsWithGemini: vi.fn(),
  curateNewsWithGroq: vi.fn(),
}));

vi.mock("./rss", () => ({ fetchRssFeed: mocks.fetchRssFeed }));
vi.mock("./gemini", () => ({ curateNewsWithGemini: mocks.curateNewsWithGemini }));
vi.mock("./groq", () => ({ curateNewsWithGroq: mocks.curateNewsWithGroq }));

let directory: string;

const article: RssArticle = {
  id: "article-1",
  sourceId: "siliguri-times",
  sourceName: "Siliguri Times",
  title: "Siliguri opens a new park",
  description: "Siliguri residents have a new public park.",
  publishedAt: "2026-12-23T08:00:00.000Z",
  url: "https://siliguritimes.com/park?utm_source=feed",
};

function draft(input: RssArticle) {
  return {
    id: input.id,
    city: "siliguri" as const,
    title: input.title,
    summary: "Siliguri has opened a public park.",
    category: "City updates" as const,
    publishedAt: input.publishedAt,
    sourceName: input.sourceName,
    sourceUrl: input.url,
    cityEvidence: "Siliguri",
  };
}

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "townza-refresh-"));
  vi.resetModules();
  vi.clearAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-23T10:00:00.000Z"));
  vi.stubEnv("TOWNZA_CURATION_DB_PATH", join(directory, "curation.sqlite"));
  vi.stubEnv("GEMINI_API_KEY", "test-key-not-a-real-credential");
  vi.stubEnv("CURATION_PROVIDER", "gemini");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  rmSync(directory, { recursive: true, force: true });
});

describe("city refresh", () => {
  it("avoids duplicates and hides changed stories even if a later Gemini call fails", async () => {
    const { getCurationCity } = await import("../../config/curationCities");
    const { refreshCityNews } = await import("./refresh");
    const { getRecentCurationNews, reviewCurationNews } = await import("./database");
    const city = getCurationCity("siliguri")!;
    const since = "2026-12-22T00:00:00.000Z";
    mocks.fetchRssFeed.mockResolvedValue([article, { ...article, id: "duplicate", url: "https://siliguritimes.com/park#top" }]);
    mocks.curateNewsWithGemini.mockResolvedValue({ items: [draft(article)], excludedIds: [] });

    const first = await refreshCityNews(city);
    expect(first.feedArticles).toBe(2);
    expect(first.curatedItems).toBe(1);
    expect(first).toMatchObject({ provider: "gemini", modelRequested: true });
    expect(first.submittedArticles).toBe(1);
    expect(first.excludedArticles).toBe(0);
    expect(first.drafts).toEqual([draft(article)]);
    expect(first.drafts[0]).not.toHaveProperty("inputHash");
    expect(mocks.curateNewsWithGemini.mock.calls[0][1]).toHaveLength(1);
    expect(getRecentCurationNews(city.slug, since)[0].reviewStatus).toBe("pending");
    expect(reviewCurationNews(city.slug, article.id, "approved", new Date().toISOString(), since)).toBe(true);

    vi.advanceTimersByTime(3 * 60 * 60 * 1000);
    const unchanged = await refreshCityNews(city);
    expect(unchanged.modelRequested).toBe(false);
    expect(unchanged).toMatchObject({ submittedArticles: 0, excludedArticles: 0, drafts: [] });
    expect(mocks.curateNewsWithGemini).toHaveBeenCalledTimes(1);
    expect(getRecentCurationNews(city.slug, since)[0].reviewStatus).toBe("approved");

    vi.advanceTimersByTime(3 * 60 * 60 * 1000);
    const changed = { ...article, description: "Siliguri residents have a newly updated park." };
    mocks.fetchRssFeed.mockResolvedValue([changed]);
    mocks.curateNewsWithGemini.mockRejectedValueOnce(new Error("Gemini unavailable"));
    await expect(refreshCityNews(city)).rejects.toThrow("Gemini unavailable");
    expect(getRecentCurationNews(city.slug, since)[0].reviewStatus).toBe("outdated");

    mocks.curateNewsWithGemini.mockResolvedValueOnce({ items: [draft(changed)], excludedIds: [] });
    await refreshCityNews(city);
    expect(getRecentCurationNews(city.slug, since)[0].reviewStatus).toBe("pending");
  }, 15_000);

  it("blocks overlapping refreshes and releases the lock after a source failure", async () => {
    const { getCurationCity } = await import("../../config/curationCities");
    const { refreshCityNews } = await import("./refresh");
    const city = getCurationCity("siliguri")!;
    let failFeed: (reason: Error) => void = () => { throw new Error("Feed was not started."); };
    mocks.fetchRssFeed.mockImplementationOnce(() => new Promise((_resolve, reject) => {
      failFeed = reject;
    }));

    const first = refreshCityNews(city);
    await expect(refreshCityNews(city)).rejects.toThrow("already in progress");
    failFeed(new Error("Feed unavailable"));
    await expect(first).rejects.toThrow("Could not fetch any");

    mocks.fetchRssFeed.mockResolvedValueOnce([]);
    await expect(refreshCityNews(city)).resolves.toMatchObject({ curatedItems: 0 });
    expect(mocks.curateNewsWithGemini).not.toHaveBeenCalled();
  });

  it("does not repeatedly send unchanged excluded articles for 24 hours", async () => {
    const { getCurationCity } = await import("../../config/curationCities");
    const { refreshCityNews } = await import("./refresh");
    const city = getCurationCity("siliguri")!;
    mocks.fetchRssFeed.mockResolvedValue([article]);
    mocks.curateNewsWithGemini.mockResolvedValue({ items: [], excludedIds: [article.id] });

    const first = await refreshCityNews(city);
    expect(first).toMatchObject({ submittedArticles: 1, excludedArticles: 1, drafts: [] });
    vi.advanceTimersByTime(3 * 60 * 60 * 1000);
    await refreshCityNews(city);
    expect(mocks.curateNewsWithGemini).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(22 * 60 * 60 * 1000);
    await refreshCityNews(city);
    expect(mocks.curateNewsWithGemini).toHaveBeenCalledTimes(2);
  });

  it("uses Groq when selected and limits each request to ten candidates", async () => {
    vi.stubEnv("CURATION_PROVIDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "test-key-not-a-real-credential");
    const { getCurationCity } = await import("../../config/curationCities");
    const { refreshCityNews } = await import("./refresh");
    const articles = Array.from({ length: 12 }, (_, index) => ({
      ...article,
      id: `article-${index}`,
      title: `Siliguri opens park ${index}`,
      url: `https://siliguritimes.com/park-${index}`,
    }));
    mocks.fetchRssFeed.mockResolvedValue(articles);
    mocks.curateNewsWithGroq.mockResolvedValue({ items: [], excludedIds: [] });
    const result = await refreshCityNews(getCurationCity("siliguri")!);
    expect(result).toMatchObject({ provider: "groq", modelRequested: true, feedArticles: 12 });
    expect(mocks.curateNewsWithGroq.mock.calls[0][1]).toHaveLength(10);
    expect(mocks.curateNewsWithGemini).not.toHaveBeenCalled();
  });
});
