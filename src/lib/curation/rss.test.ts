import { describe, expect, it } from "vitest";
import { curationSources } from "../../config/curationSources";
import { parseRssFeed } from "./rss";
import { canonicalArticleUrl, headlineKey } from "./deduplication";

describe("RSS feed parsing", () => {
  it("extracts a source-linked article and decodes CDATA and XML entities", () => {
    const source = curationSources.find(entry => entry.id === "the-hindu-bengaluru")!;
    const xml = `<?xml version="1.0"?><rss><channel><item>
      <title><![CDATA[Bengaluru &amp; its parks]]></title>
      <link>https://www.thehindu.com/news/cities/bangalore/story/article123.ece</link>
      <description><![CDATA[<p>Updates for Bengaluru&#39;s residents.</p>]]></description>
      <pubDate>Tue, 22 Dec 2026 12:00:00 +0530</pubDate>
    </item></channel></rss>`;

    const [article] = parseRssFeed(xml, source);
    expect(article.title).toBe("Bengaluru & its parks");
    expect(article.description).toBe("Updates for Bengaluru's residents.");
    expect(article.url).toBe("https://www.thehindu.com/news/cities/bangalore/story/article123.ece");
    expect(article.id).toHaveLength(64);
  });

  it("rejects article links outside the configured publisher domains", () => {
    const source = curationSources.find(entry => entry.id === "the-hindu-bengaluru")!;
    const xml = `<rss><channel><item>
      <title>Local headline</title>
      <link>https://example.com/redirect</link>
      <description>About Bengaluru.</description>
      <pubDate>Tue, 22 Dec 2026 12:00:00 +0530</pubDate>
    </item></channel></rss>`;

    expect(parseRssFeed(xml, source)).toEqual([]);
  });

  it.each([
    ["hyderabad", "the-hindu-hyderabad", "https://www.thehindu.com/news/cities/Hyderabad/example.ece"],
    ["chennai", "the-hindu-chennai", "https://www.thehindu.com/news/cities/chennai/example.ece"],
    ["guwahati", "assam-tribune-guwahati", "https://assamtribune.com/guwahati/example"],
    ["jalpaiguri", "siliguri-times-jalpaiguri", "https://admin.siliguritimes.com/example/"],
  ])("parses an allowed publisher article for %s", (city, sourceId, articleUrl) => {
    const source = curationSources.find(entry => entry.id === sourceId)!;
    expect(source.city).toBe(city);
    const xml = `<rss><channel><item>
      <title>${city} update</title>
      <link>${articleUrl}</link>
      <description>A local report.</description>
      <pubDate>Tue, 22 Dec 2026 12:00:00 +0530</pubDate>
    </item></channel></rss>`;
    expect(parseRssFeed(xml, source)).toMatchObject([{ title: `${city} update`, url: articleUrl }]);
  });

  it("normalizes tracking links and identical headlines for duplicate checks", () => {
    expect(canonicalArticleUrl("https://www.thehindu.com/story/?utm_source=feed&fbclid=1#top"))
      .toBe(canonicalArticleUrl("https://thehindu.com/story"));
    expect(headlineKey("Bengaluru: new park opens!")).toBe(headlineKey("BENGALURU — new park opens"));
    expect(headlineKey("Bengaluru: new park opens")).not.toBe(headlineKey("Bengaluru: new park closes"));
  });
});
