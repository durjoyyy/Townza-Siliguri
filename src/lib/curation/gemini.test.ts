import { afterEach, describe, expect, it, vi } from "vitest";
import { getCurationCity } from "../../config/curationCities";
import { curateNewsWithGemini } from "./gemini";
import type { RssArticle } from "./rss";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Gemini request", () => {
  it("uses the current free-tier model and validates structured results", async () => {
    vi.stubEnv("GEMINI_API_KEY", "not-a-real-credential");
    vi.stubEnv("GEMINI_MODEL", "");
    const article: RssArticle = {
      id: "article-1",
      sourceId: "siliguri-times",
      sourceName: "Siliguri Times",
      title: "Siliguri opens a park",
      description: "Siliguri residents have a new park.",
      publishedAt: "2026-12-23T08:00:00.000Z",
      url: "https://siliguritimes.com/park",
    };
    const modelOutput = {
      items: [{
        articleId: article.id,
        include: true,
        category: "City updates",
        summary: "Siliguri has opened a park.",
        cityEvidence: "Siliguri",
      }],
    };
    const mockFetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(modelOutput) }] } }],
    }), { status: 200 }));
    vi.stubGlobal("fetch", mockFetch);

    const result = await curateNewsWithGemini(getCurationCity("siliguri")!, [article]);
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toContain("gemini-3.5-flash-lite:generateContent");
    expect(url).not.toContain("not-a-real-credential");
    const body = JSON.parse(String(options.body));
    expect(body.generationConfig).not.toHaveProperty("temperature");
    expect(body.generationConfig.responseMimeType).toBe("application/json");
    expect(result.items).toMatchObject([{ title: article.title, sourceUrl: article.url }]);
  });
});
