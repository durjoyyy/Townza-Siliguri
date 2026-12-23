import type { CurationCity } from "../../config/curationCities";
import type { RssArticle } from "./rss";

export const curationCategories = [
  "City updates",
  "Culture",
  "Business",
  "Education",
  "Environment",
  "Transport",
  "Other",
] as const;

export type CuratedNewsItem = {
  id: string;
  city: CurationCity["slug"];
  title: string;
  summary: string;
  category: (typeof curationCategories)[number];
  publishedAt: string;
  sourceName: string;
  sourceUrl: string;
  cityEvidence: string;
};

export type CuratedNewsResponse = {
  items: CuratedNewsItem[];
  excludedIds: string[];
};

type ModelNewsItem = {
  articleId: string;
  include: boolean;
  category: string;
  summary: string;
  cityEvidence: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizedText(value: string): string {
  return value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function isModelNewsItem(value: unknown): value is ModelNewsItem {
  return isRecord(value)
    && typeof value.articleId === "string"
    && typeof value.include === "boolean"
    && typeof value.category === "string"
    && typeof value.summary === "string"
    && typeof value.cityEvidence === "string";
}

export function validateCuratedNews(
  response: unknown,
  city: CurationCity,
  articles: readonly RssArticle[],
): CuratedNewsItem[] {
  if (!isRecord(response) || !Array.isArray(response.items)) {
    throw new Error("The model returned an unexpected curation response.");
  }

  const articlesById = new Map(articles.map(article => [article.id, article]));
  const seenIds = new Set<string>();
  const result: CuratedNewsItem[] = [];

  for (const candidate of response.items) {
    if (!isModelNewsItem(candidate) || !candidate.include || seenIds.has(candidate.articleId)) continue;
    const article = articlesById.get(candidate.articleId);
    if (!article) continue;

    const category = curationCategories.find(value => value === candidate.category);
    const summary = candidate.summary.trim();
    const evidence = candidate.cityEvidence.trim();
    const normalizedEvidence = normalizedText(evidence);
    const sourceText = normalizedText(`${article.title} ${article.description}`);
    const hasCityAlias = city.aliases.some(alias => ` ${normalizedEvidence} `.includes(` ${normalizedText(alias)} `));

    if (!category || !summary || summary.length > 360 || evidence.length < 3 || evidence.length > 160) continue;
    if (!sourceText.includes(normalizedEvidence) || !hasCityAlias) continue;

    seenIds.add(candidate.articleId);
    result.push({
      id: article.id,
      city: city.slug,
      title: article.title,
      summary,
      category,
      publishedAt: article.publishedAt,
      sourceName: article.sourceName,
      sourceUrl: article.url,
      cityEvidence: evidence,
    });
  }

  return result;
}

export function validateCuratedResponse(
  response: unknown,
  city: CurationCity,
  articles: readonly RssArticle[],
): CuratedNewsResponse {
  if (!isRecord(response) || !Array.isArray(response.items)) {
    throw new Error("The model returned an unexpected curation response.");
  }
  const allowedIds = new Set(articles.map(article => article.id));
  const seenIds = new Set<string>();
  const excludedIds: string[] = [];

  for (const candidate of response.items) {
    if (!isModelNewsItem(candidate) || !allowedIds.has(candidate.articleId) || seenIds.has(candidate.articleId)) {
      throw new Error("The model returned invalid or duplicate article decisions.");
    }
    seenIds.add(candidate.articleId);
    if (!candidate.include) excludedIds.push(candidate.articleId);
  }
  if (seenIds.size !== allowedIds.size) throw new Error("The model did not return a decision for every article.");
  const items = validateCuratedNews(response, city, articles);
  if (items.length !== seenIds.size - excludedIds.length) {
    throw new Error("The model returned a story with invalid city evidence or summary.");
  }
  return { items, excludedIds };
}
