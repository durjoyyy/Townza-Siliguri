import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { news } from "../data/news";
import { getNewsIllustration } from "../config/newsIllustrations";
import type { StoredCurationNews } from "@/lib/curation/database";
import { makeNewsFeed } from "./newsFeed";

const now = new Date("2030-01-01T00:00:00Z");
const draft: StoredCurationNews = {
  id: "local-1",
  city: "mumbai",
  title: "Mumbai transport update",
  summary: "A local transport report.",
  category: "Transport",
  publishedAt: "2029-12-30T00:00:00Z",
  sourceName: "Example",
  sourceUrl: "https://example.com/story",
  cityEvidence: "Mumbai",
  lastCuratedAt: "2029-12-30T00:00:00Z",
  reviewStatus: "pending",
  inputHash: null,
};

describe("makeNewsFeed", () => {
  it("shows unreviewed and approved stories for the selected city but not rejected or outdated stories", () => {
    const records: StoredCurationNews[] = [
      draft,
      { ...draft, id: "rejected", reviewStatus: "rejected" },
      { ...draft, id: "outdated", reviewStatus: "outdated" },
      { ...draft, id: "other", city: "delhi", reviewStatus: "approved" },
      { ...draft, id: "approved", title: "Another Mumbai story", sourceUrl: "https://example.com/another", reviewStatus: "approved" },
    ];
    const result = makeNewsFeed("mumbai", news, records, now);
    expect(result.map(item => item.id)).toEqual(["curated-local-1", "curated-approved"]);
    expect(result.every(item => item.aiGenerated)).toBe(true);
  });

  it("sorts by publication date, deduplicates source URLs and headlines, and excludes future stories", () => {
    const records: StoredCurationNews[] = [
      { ...draft, id: "older", reviewStatus: "approved", publishedAt: "2029-12-28T00:00:00Z" },
      { ...draft, id: "newer", reviewStatus: "approved", publishedAt: "2029-12-30T00:00:00Z", sourceUrl: "https://example.com/story?utm_source=test" },
      { ...draft, id: "same-headline", reviewStatus: "approved", publishedAt: "2029-12-29T00:00:00Z", sourceUrl: "https://example.org/other" },
      { ...draft, id: "future", reviewStatus: "approved", title: "Future story", publishedAt: "2031-01-01T00:00:00Z" },
      { ...draft, id: "separate", reviewStatus: "approved", title: "Another report", sourceUrl: "https://example.org/separate", publishedAt: "2029-12-27T00:00:00Z" },
    ];
    expect(makeNewsFeed("mumbai", [], records, now).map(item => item.id)).toEqual(["curated-newer", "curated-separate"]);
  });

  it("uses credited images for published stories and headline illustrations for approved drafts", () => {
    const curated = { ...draft, reviewStatus: "approved" as const };
    const [existing] = makeNewsFeed("siliguri", [news[0]], [], now);
    const [generated] = makeNewsFeed("mumbai", [], [curated], now);
    expect(existing.image).toEqual({
      src: news[0].coverImage,
      alt: news[0].imageAlt,
      credit: news[0].imageCredit,
      sourceUrl: news[0].imageSourceUrl,
    });
    expect(generated.image).toEqual(getNewsIllustration(curated.title));
    const exampleHeadlines = ["City update", "Book fair", "Water supply", "Traffic changes", "Health conference"];
    for (const title of exampleHeadlines) {
      const image = getNewsIllustration(title);
      expect(image.credit).toBeTruthy();
      expect(image.sourceUrl).toMatch(/^https:\/\//);
      expect(existsSync(join(process.cwd(), "public", image.src.replace(/^\//, "")))).toBe(true);
    }
    expect(getNewsIllustration("Manager held for stealing from flats")).toEqual(getNewsIllustration("City update"));
  });
});
