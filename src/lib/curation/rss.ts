import { createHash } from "node:crypto";
import type { CurationFeedSource } from "../../config/curationSources";
import { canonicalArticleUrl } from "./deduplication";

export type RssArticle = {
  id: string;
  sourceId: string;
  sourceName: string;
  title: string;
  description: string;
  publishedAt: string;
  url: string;
};

function decodeXml(value: string): string {
  let decoded = value;
  for (let pass = 0; pass < 2; pass += 1) {
    decoded = decoded.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, code: string) => {
      const normalized = code.toLowerCase();
      if (normalized === "amp") return "&";
      if (normalized === "lt") return "<";
      if (normalized === "gt") return ">";
      if (normalized === "quot") return '"';
      if (normalized === "apos") return "'";
      if (normalized === "nbsp") return " ";

      const numeric = normalized.startsWith("#x")
        ? Number.parseInt(normalized.slice(2), 16)
        : Number.parseInt(normalized.slice(1), 10);
      return Number.isFinite(numeric) && numeric > 0 && numeric <= 0x10ffff
        ? String.fromCodePoint(numeric)
        : "";
    });
  }
  return decoded;
}

function tagText(xml: string, tagName: string): string {
  const escapedTag = tagName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`<${escapedTag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}\\s*>`, "i").exec(xml);
  if (!match) return "";

  return decodeXml(
    match[1]
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

function isAllowedHost(hostname: string, allowedHosts: readonly string[]): boolean {
  return allowedHosts.some(host => hostname.toLowerCase() === host.toLowerCase());
}

export function parseRssFeed(xml: string, source: CurationFeedSource): RssArticle[] {
  if (xml.length > 2_000_000) throw new Error(`${source.name} feed is larger than the allowed limit.`);
  if (!/<rss\b|<rdf:RDF\b/i.test(xml)) throw new Error(`${source.name} did not return an RSS feed.`);

  const articleXml = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item\s*>/gi) ?? [];
  const articles: RssArticle[] = [];

  for (const itemXml of articleXml) {
    const title = tagText(itemXml, "title").slice(0, 240);
    const description = tagText(itemXml, "description").slice(0, 800);
    const publishedDate = new Date(tagText(itemXml, "pubDate"));
    const articleUrl = tagText(itemXml, "link");

    if (!title || !articleUrl || !Number.isFinite(publishedDate.getTime())) continue;

    let url: URL;
    try {
      url = new URL(articleUrl);
    } catch {
      continue;
    }

    if (url.protocol !== "https:" || !isAllowedHost(url.hostname, source.articleHosts)) continue;
    url.hash = "";

    const canonicalUrl = canonicalArticleUrl(url.toString());
    articles.push({
      id: createHash("sha256").update(`${source.city}\n${canonicalUrl}`).digest("hex"),
      sourceId: source.id,
      sourceName: source.name,
      title,
      description,
      publishedAt: publishedDate.toISOString(),
      url: url.toString(),
    });
  }

  return articles;
}

export async function fetchRssFeed(source: CurationFeedSource): Promise<RssArticle[]> {
  const feedUrl = new URL(source.feedUrl);
  if (feedUrl.protocol !== "https:" || !isAllowedHost(feedUrl.hostname, source.feedHosts)) {
    throw new Error(`${source.name} feed URL is not on its approved host.`);
  }

  const response = await fetch(feedUrl, {
    headers: { accept: "application/rss+xml, application/xml, text/xml" },
    redirect: "error",
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`${source.name} feed returned HTTP ${response.status}.`);

  const xml = await response.text();
  return parseRssFeed(xml, source);
}
