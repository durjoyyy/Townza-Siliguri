import type { CurationCity } from "../../config/curationCities";
import type { RssArticle } from "./rss";
import { curationInput, curationInstructions } from "./prompt";
import { curationCategories, type CuratedNewsResponse, validateCuratedResponse } from "./validation";

const responseSchema = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          articleId: { type: "string" },
          include: { type: "boolean" },
          category: { type: "string", enum: [...curationCategories] },
          summary: { type: "string" },
          cityEvidence: { type: "string" },
        },
        required: ["articleId", "include", "category", "summary", "cityEvidence"],
        additionalProperties: false,
      },
    },
  },
  required: ["items"],
  additionalProperties: false,
};

type GroqResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
};

export async function curateNewsWithGroq(
  city: CurationCity,
  articles: readonly RssArticle[],
): Promise<CuratedNewsResponse> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("GROQ_API_KEY is missing. Add it to .env.local and restart the dev server.");
  if (articles.length === 0) return { items: [], excludedIds: [] };

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b",
      messages: [
        { role: "system", content: curationInstructions },
        { role: "user", content: curationInput(city, articles) },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "townza_city_news", strict: true, schema: responseSchema },
      },
    }),
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Groq returned HTTP ${response.status}. Check the API key, quota, and model access.`);

  let payload: GroqResponse;
  try {
    payload = await response.json() as GroqResponse;
  } catch {
    throw new Error("Groq returned an unreadable response.");
  }
  const text = payload.choices?.[0]?.message?.content;
  if (!text || typeof text !== "string") throw new Error("Groq returned no curated news items.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Groq did not return valid structured JSON.");
  }
  return validateCuratedResponse(parsed, city, articles);
}
