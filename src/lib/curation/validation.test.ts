import { describe, expect, it } from "vitest";
import { getCurationCity } from "../../config/curationCities";
import type { RssArticle } from "./rss";
import { validateCuratedNews, validateCuratedResponse } from "./validation";

const city = getCurationCity("bengaluru")!;
const article: RssArticle = {
  id: "source-article-1",
  sourceId: "the-hindu-bengaluru",
  sourceName: "The Hindu",
  title: "Bengaluru civic body announces a new public park",
  description: "The project will be developed near the city centre.",
  publishedAt: "2026-12-22T06:30:00.000Z",
  url: "https://www.thehindu.com/news/cities/bangalore/story/article123.ece",
};

describe("curated article validation", () => {
  it("keeps only items tied to a known article and exact city evidence", () => {
    const result = validateCuratedNews({
      items: [
        {
          articleId: article.id,
          include: true,
          category: "City updates",
          summary: "The civic body announced a public park project near the city centre.",
          cityEvidence: "Bengaluru civic body",
        },
        {
          articleId: "invented-article",
          include: true,
          category: "City updates",
          summary: "An unsupported story.",
          cityEvidence: "Bengaluru",
        },
        {
          articleId: article.id,
          include: true,
          category: "City updates",
          summary: "An unsupported duplicate.",
          cityEvidence: "Mumbai",
        },
      ],
    }, city, [article]);

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe(article.title);
    expect(result[0].sourceUrl).toBe(article.url);
  });

  it("rejects invalid category, oversized summary, or unquoted city evidence", () => {
    const result = validateCuratedNews({
      items: [
        {
          articleId: article.id,
          include: true,
          category: "Breaking",
          summary: "A short summary.",
          cityEvidence: "Bengaluru",
        },
        {
          articleId: article.id,
          include: true,
          category: "City updates",
          summary: "x".repeat(361),
          cityEvidence: "Bengaluru",
        },
        {
          articleId: article.id,
          include: true,
          category: "City updates",
          summary: "A short summary.",
          cityEvidence: "Mumbai",
        },
      ],
    }, city, [article]);

    expect(result).toEqual([]);
  });

  it("requires exactly one decision per supplied article", () => {
    expect(() => validateCuratedResponse({ items: [] }, city, [article])).toThrow(/every article/);
    const excluded = {
      articleId: article.id,
      include: false,
      category: "Other",
      summary: "",
      cityEvidence: "",
    };
    expect(validateCuratedResponse({ items: [excluded] }, city, [article]))
      .toEqual({ items: [], excludedIds: [article.id] });
    expect(() => validateCuratedResponse({ items: [excluded, excluded] }, city, [article]))
      .toThrow(/duplicate/);
    expect(() => validateCuratedResponse({
      items: [{ ...excluded, include: true, category: "City updates", summary: "News", cityEvidence: "Mumbai" }],
    }, city, [article])).toThrow(/invalid city evidence/);
  });

  it.each([
    ["hyderabad", "Hyderabad"],
    ["chennai", "Chennai"],
    ["guwahati", "Guwahati"],
    ["jalpaiguri", "Jalpaiguri"],
  ])("requires source evidence for %s", (slug, name) => {
    const selectedCity = getCurationCity(slug)!;
    const localArticle = { ...article, title: `${name} opens a park` };
    const decision = {
      articleId: localArticle.id,
      include: true,
      category: "City updates",
      summary: "A new park has opened.",
      cityEvidence: name,
    };
    expect(validateCuratedNews({ items: [decision] }, selectedCity, [localArticle])).toHaveLength(1);
    expect(validateCuratedNews({ items: [decision] }, selectedCity, [article])).toEqual([]);
  });
});
