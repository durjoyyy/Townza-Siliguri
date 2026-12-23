import { afterEach, describe, expect, it, vi } from "vitest";
import { curationProviderStatus } from "./provider";

afterEach(() => vi.unstubAllEnvs());

describe("curation provider", () => {
  it("keeps Gemini as the default and detects its missing key", () => {
    vi.stubEnv("CURATION_PROVIDER", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(curationProviderStatus()).toMatchObject({ provider: "gemini", error: expect.stringContaining("GEMINI_API_KEY") });
  });

  it("selects Groq without exposing its key", () => {
    vi.stubEnv("CURATION_PROVIDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "not-a-real-credential");
    expect(curationProviderStatus()).toEqual({ provider: "groq", label: "Groq", error: null });
  });

  it("rejects unknown providers instead of silently switching", () => {
    vi.stubEnv("CURATION_PROVIDER", "unknown");
    expect(curationProviderStatus()).toMatchObject({ provider: null, error: expect.stringContaining("CURATION_PROVIDER") });
  });
});
