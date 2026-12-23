import { AuthApiError, AuthSessionMissingError } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.hoisted(() => vi.fn());
const serverAuth = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ serverAuth }));
vi.mock("@/lib/eventSubmission", () => import("../../../../lib/eventSubmission"));

import { POST } from "./route";

const submission = {
  title: "Community music evening",
  description: "An open community music evening with local performers.",
  category: "Music",
  venue: "Town Hall",
  address: "Town Hall, Siliguri",
  startDate: "2027-01-10",
  endDate: "2027-01-10",
  organizer: "",
  priceLabel: "",
  sourceUrl: "https://example.org/event",
  ticketUrl: "",
};

function request() {
  return new NextRequest("http://localhost:3000/api/events/submissions", {
    method: "POST",
    body: JSON.stringify(submission),
    headers: { "content-type": "application/json" },
  });
}

describe("event submission authentication", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    serverAuth.mockResolvedValue({ auth: { getUser } });
  });

  it("asks guests to sign in when Supabase reports a missing session", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: new AuthSessionMissingError() });
    const response = await POST(request());
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Sign in before submitting an event." });
  });

  it("reports other authentication failures as service errors", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: new AuthApiError("Unavailable", 503, "unexpected_failure") });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect((await POST(request())).status).toBe(503);
    } finally {
      log.mockRestore();
    }
  });
});
