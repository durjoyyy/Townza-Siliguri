import { afterEach, describe, expect, it, vi } from "vitest";
import { getCurationCity } from "../../config/curationCities";
import { curateNewsWithGroq } from "./groq";
import type { RssArticle } from "./rss";

const city = getCurationCity("siliguri")!;
const article: RssArticle = {
  id: "article-1",
  sourceId: "siliguri-times",
  sourceName: "Siliguri Times",
  title: "Siliguri opens a park",
  description: "Siliguri residents have a new park.",
  publishedAt: "2026-12-23T08:00:00.000Z",
  url: "https://siliguritimes.com/park",
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Groq curation", () => {
  it("requests strict structured output and validates the source-linked result", async () => {
    vi.stubEnv("GROQ_API_KEY", "not-a-real-credential");
    vi.stubEnv("GROQ_MODEL", "");
    const output = { items: [{
      articleId: article.id,
      include: true,
      category: "City updates",
      summary: "Siliguri has opened a park.",
      cityEvidence: "Siliguri",
    }] };
    const mockFetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify(output) } }],
    }), { status: 200 }));
    vi.stubGlobal("fetch", mockFetch);

    const result = await curateNewsWithGroq(city, [article]);
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(options.headers.authorization).toBe("Bearer not-a-real-credential");
    const body = JSON.parse(String(options.body));
    expect(body.model).toBe("openai/gpt-oss-20b");
    expect(body.response_format.json_schema.strict).toBe(true);
    expect(body.response_format.json_schema.schema.additionalProperties).toBe(false);
    expect(result.items).toMatchObject([{ title: article.title, sourceUrl: article.url }]);
  });

  it("surfaces API errors without including response contents", async () => {
    vi.stubEnv("GROQ_API_KEY", "not-a-real-credential");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("private response", { status: 401 })));
    await expect(curateNewsWithGroq(city, [article])).rejects.toThrow("Groq returned HTTP 401");
  });

  it("rejects unverified model output", async () => {
    vi.stubEnv("GROQ_API_KEY", "not-a-real-credential");
    const output = { items: [{
      articleId: article.id,
      include: true,
      category: "City updates",
      summary: "A park opened.",
      cityEvidence: "Kolkata",
    }] };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify(output) } }],
    }), { status: 200 })));
    await expect(curateNewsWithGroq(city, [article])).rejects.toThrow("invalid city evidence");
  });
});
