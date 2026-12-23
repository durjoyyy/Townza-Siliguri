import { randomUUID } from "node:crypto";
import type { CurationCity, CurationCitySlug } from "../../config/curationCities";
import { curationSources } from "../../config/curationSources";
import { curateNewsWithGemini } from "./gemini";
import { curateNewsWithGroq } from "./groq";
import { curationProviderStatus, type CurationProvider } from "./provider";
import {
  claimCurationRefresh,
  getRecentCurationNews,
  getRecentExclusions,
  markCurationOutdated,
  releaseCurationRefresh,
  saveCurationRefresh,
} from "./database";
import { articleFingerprint, canonicalArticleUrl, headlineKey } from "./deduplication";
import { fetchRssFeed, type RssArticle } from "./rss";
import type { CuratedNewsItem } from "./validation";

const refreshCooldownMs = 3 * 60 * 60 * 1000;
const articleAgeLimitMs = 72 * 60 * 60 * 1000;
const futureDateToleranceMs = 5 * 60 * 1000;
const maxArticlesPerCity = { gemini: 30, groq: 10 } as const;

export class CurationRefreshError extends Error {
  constructor(message: string, readonly statusCode: number) {
    super(message);
    this.name = "CurationRefreshError";
  }
}

export type CurationRefreshReport = {
  city: CurationCitySlug;
  sourceCount: number;
  sourceErrors: string[];
  feedArticles: number;
  curatedItems: number;
  modelRequested: boolean;
  provider: CurationProvider;
  refreshedAt: string;
  submittedArticles: number;
  excludedArticles: number;
  drafts: CuratedNewsItem[];
};

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : "Unexpected source error.";
}

export async function refreshCityNews(city: CurationCity): Promise<CurationRefreshReport> {
  const status = curationProviderStatus();
  if (status.error || !status.provider) throw new CurationRefreshError(status.error ?? "Curation provider is not configured.", 503);

  const token = randomUUID();
  const claim = claimCurationRefresh(city.slug, token, new Date(), refreshCooldownMs);
  if (claim === "cooldown") throw new CurationRefreshError("This city was refreshed within the last three hours. Please try again later.", 429);
  if (claim === "busy") throw new CurationRefreshError("A refresh for this city is already in progress.", 409);

  try {
    return await refreshClaimedCityNews(city, token, status.provider);
  } finally {
    releaseCurationRefresh(city.slug, token);
  }
}

async function refreshClaimedCityNews(city: CurationCity, token: string, provider: CurationProvider): Promise<CurationRefreshReport> {
  const sources = curationSources.filter(source => source.city === city.slug);
  const results = await Promise.all(sources.map(async source => {
    try {
      return { source, articles: await fetchRssFeed(source), error: null };
    } catch (error) {
      return { source, articles: [] as RssArticle[], error: `${source.name}: ${messageFromError(error)}` };
    }
  }));
  const sourceErrors = results.flatMap(result => result.error ? [result.error] : []);
  const successfulSourceCount = results.length - sourceErrors.length;
  if (successfulSourceCount === 0) {
    throw new CurationRefreshError(`Could not fetch any ${city.name} news feeds. ${sourceErrors.join(" ")}`, 502);
  }

  const now = Date.now();
  const articles = results
    .flatMap(result => result.articles)
    .filter(article => {
      const publishedAt = Date.parse(article.publishedAt);
      return publishedAt >= now - articleAgeLimitMs && publishedAt <= now + futureDateToleranceMs;
    })
    .sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt));

  const existing = getRecentCurationNews(city.slug, new Date(now - articleAgeLimitMs).toISOString());
  const excludedRecently = getRecentExclusions(city.slug, new Date(now - 24 * 60 * 60 * 1000).toISOString());
  const existingByUrl = new Map(existing.map(item => [canonicalArticleUrl(item.sourceUrl), item]));
  const existingTitles = new Set(existing.map(item => headlineKey(item.title)).filter(Boolean));
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const changedIds = new Set<string>();
  const candidates: RssArticle[] = [];
  const originals = new Map<string, { id: string; inputHash: string }>();

  for (const article of articles) {
    const url = canonicalArticleUrl(article.url);
    const title = headlineKey(article.title);
    const previous = existingByUrl.get(url);
    const inputHash = articleFingerprint(article);
    if (previous && previous.inputHash !== inputHash) changedIds.add(previous.id);
    if (seenUrls.has(url) || (title && seenTitles.has(title))) continue;
    seenUrls.add(url);
    if (title) seenTitles.add(title);
    if (previous && previous.inputHash === inputHash && previous.reviewStatus !== "outdated") continue;
    if (excludedRecently.get(url) === inputHash) continue;
    if (!previous && title && existingTitles.has(title)) continue;
    if (candidates.length >= maxArticlesPerCity[provider]) continue;
    candidates.push(article);
    originals.set(article.id, { id: previous?.id ?? article.id, inputHash });
  }

  markCurationOutdated(city.slug, [...changedIds]);

  let curatedItems: (CuratedNewsItem & { inputHash: string })[] = [];
  let excluded: { sourceKey: string; inputHash: string }[] = [];
  if (candidates.length) {
    try {
      const result = await (provider === "groq" ? curateNewsWithGroq(city, candidates) : curateNewsWithGemini(city, candidates));
      curatedItems = result.items.map(item => {
        const original = originals.get(item.id);
        if (!original) throw new Error("The curated article did not match a feed item.");
        return { ...item, id: original.id, inputHash: original.inputHash };
      });
      excluded = result.excludedIds.map(id => {
        const article = candidates.find(candidate => candidate.id === id);
        if (!article) throw new Error("An excluded article did not match a feed item.");
        return { sourceKey: canonicalArticleUrl(article.url), inputHash: articleFingerprint(article) };
      });
    } catch (error) {
      throw new CurationRefreshError(messageFromError(error), 502);
    }
  }
  const refreshedAt = new Date().toISOString();
  saveCurationRefresh(city.slug, curatedItems, excluded, refreshedAt, successfulSourceCount, token);

  return {
    city: city.slug,
    sourceCount: successfulSourceCount,
    sourceErrors,
    feedArticles: articles.length,
    curatedItems: curatedItems.length,
    modelRequested: candidates.length > 0,
    provider,
    refreshedAt,
    submittedArticles: candidates.length,
    excludedArticles: excluded.length,
    drafts: curatedItems.map(item => ({
      id: item.id,
      city: item.city,
      title: item.title,
      summary: item.summary,
      category: item.category,
      publishedAt: item.publishedAt,
      sourceName: item.sourceName,
      sourceUrl: item.sourceUrl,
      cityEvidence: item.cityEvidence,
    })),
  };
}
