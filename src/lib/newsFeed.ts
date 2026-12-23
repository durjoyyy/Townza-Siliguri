import type { CurationCitySlug } from "@/config/curationCities";
import type { StoredCurationNews } from "@/lib/curation/database";
import { canonicalArticleUrl, headlineKey } from "./curation/deduplication";
import type { NewsArticle } from "@/types/content";
import { getNewsIllustration, type NewsIllustration } from "../config/newsIllustrations";

export type FeedItem = {
  id: string;
  title: string;
  summary: string;
  category: string;
  publishedAt: string;
  sourceName: string;
  sourceUrl: string;
  detailUrl?: string;
  sponsored?: boolean;
  aiGenerated?: boolean;
  image: NewsIllustration;
};

export function makeNewsFeed(
  city: CurationCitySlug,
  articles: readonly NewsArticle[],
  curated: readonly StoredCurationNews[],
  now: Date,
): FeedItem[] {
  const existing: FeedItem[] = city === "siliguri" ? articles
    .filter(article => article.status === "published")
    .map(article => ({
      id: `existing-${article.id}`,
      title: article.title,
      summary: article.excerpt,
      category: article.category,
      publishedAt: article.publishedAt,
      sourceName: article.sourceName,
      sourceUrl: article.sourceUrl,
      detailUrl: `/news/${article.slug}`,
      sponsored: article.isSponsored,
      image: {
        src: article.coverImage,
        alt: article.imageAlt,
        credit: article.imageCredit,
        sourceUrl: article.imageSourceUrl,
      },
    })) : [];
  const cityStories: FeedItem[] = curated
    .filter(article => article.city === city && (article.reviewStatus === "approved" || article.reviewStatus === "pending"))
    .map(article => ({
      id: `curated-${article.id}`,
      title: article.title,
      summary: article.summary,
      category: article.category,
      publishedAt: article.publishedAt,
      sourceName: article.sourceName,
      sourceUrl: article.sourceUrl,
      aiGenerated: true,
      image: getNewsIllustration(article.title),
    }));

  const urls = new Set<string>();
  const headlines = new Set<string>();
  return [...existing, ...cityStories]
    .filter(item => Number.isFinite(Date.parse(item.publishedAt)) && Date.parse(item.publishedAt) <= now.getTime())
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .filter(item => {
      const url = canonicalArticleUrl(item.sourceUrl);
      const headline = headlineKey(item.title);
      if (urls.has(url) || headlines.has(headline)) return false;
      urls.add(url);
      headlines.add(headline);
      return true;
    });
}
