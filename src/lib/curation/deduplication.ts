import { createHash } from "node:crypto";
import type { RssArticle } from "./rss";

export function canonicalArticleUrl(value: string): string {
  const url = new URL(value);
  url.hash = "";
  url.hostname = url.hostname.replace(/^www\./, "");
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_.+|fbclid|gclid|mc_cid|mc_eid)$/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString();
}

export function headlineKey(title: string): string {
  return title.toLocaleLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function articleFingerprint(article: RssArticle): string {
  return createHash("sha256")
    .update(JSON.stringify([article.title, article.description, article.publishedAt]))
    .digest("hex");
}
