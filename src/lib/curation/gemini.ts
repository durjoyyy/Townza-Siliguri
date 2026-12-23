import type { CurationCity } from "../../config/curationCities";
import type { RssArticle } from "./rss";
import { curationInput, curationInstructions } from "./prompt";
import { curationCategories, type CuratedNewsResponse, validateCuratedResponse } from "./validation";

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

const responseSchema = {
  type: "OBJECT",
  properties: {
    items: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          articleId: { type: "STRING" },
          include: { type: "BOOLEAN" },
          category: { type: "STRING", enum: [...curationCategories] },
          summary: { type: "STRING" },
          cityEvidence: { type: "STRING" },
        },
        required: ["articleId", "include", "category", "summary", "cityEvidence"],
      },
    },
  },
  required: ["items"],
};

export async function curateNewsWithGemini(
  city: CurationCity,
  articles: readonly RssArticle[],
): Promise<CuratedNewsResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing. Add it to .env.local and restart the dev server.");
  if (articles.length === 0) return { items: [], excludedIds: [] };

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: curationInstructions,
          }],
        },
        contents: [{
          role: "user",
          parts: [{
            text: curationInput(city, articles),
          }],
        }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    },
  );

  if (!response.ok) throw new Error(`Gemini returned HTTP ${response.status}. Check the API key, quota, and model access.`);

  let payload: GeminiResponse;
  try {
    payload = await response.json() as GeminiResponse;
  } catch {
    throw new Error("Gemini returned an unreadable response.");
  }

  const text = payload.candidates?.[0]?.content?.parts
    ?.map(part => part.text)
    .find((part): part is string => typeof part === "string");
  if (!text) throw new Error("Gemini returned no curated news items.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Gemini did not return valid structured JSON.");
  }

  return validateCuratedResponse(parsed, city, articles);
}
