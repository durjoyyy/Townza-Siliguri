import { afterEach, describe, expect, it, vi } from "vitest";
import { isLocalSameOriginRequest } from "./localRequest";

afterEach(() => vi.unstubAllEnvs());

describe("local review and refresh requests", () => {
  it("accepts only same-origin localhost requests in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(isLocalSameOriginRequest(new Request("http://localhost:3000/api/local-curation/review", {
      headers: { origin: "http://localhost:3000" },
    }))).toBe(true);
    expect(isLocalSameOriginRequest(new Request("http://localhost:3000/api/local-curation/review", {
      headers: { origin: "https://example.com" },
    }))).toBe(false);
    vi.stubEnv("NODE_ENV", "production");
    expect(isLocalSameOriginRequest(new Request("http://localhost:3000/api/local-curation/review", {
      headers: { origin: "http://localhost:3000" },
    }))).toBe(false);
  });
});
