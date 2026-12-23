import { describe, expect, it } from "vitest";
import { validateEventSubmission } from "./eventSubmission";

const validSubmission = {
  title: "Community music evening",
  description: "An open community music evening with local performers and refreshments.",
  category: "Music",
  venue: "Town Hall",
  address: "Town Hall, Siliguri",
  startDate: "2027-01-10",
  endDate: "2027-01-10",
  organizer: "Community group",
  priceLabel: "Free",
  sourceUrl: "https://example.org/event",
  ticketUrl: "",
};

describe("event submission validation", () => {
  it("accepts complete valid details and trims submitted strings", () => {
    const result = validateEventSubmission({ ...validSubmission, title: ` ${validSubmission.title} ` });
    expect(result.ok && result.data.title).toBe(validSubmission.title);
  });

  it("rejects reversed dates, unsafe URLs, and unknown categories", () => {
    const reversed = validateEventSubmission({ ...validSubmission, endDate: "2027-01-09" });
    const unsafeUrl = validateEventSubmission({ ...validSubmission, sourceUrl: "javascript:alert(1)" });
    const category = validateEventSubmission({ ...validSubmission, category: "made up" });
    expect(!reversed.ok && reversed.error).toContain("End date");
    expect(!unsafeUrl.ok && unsafeUrl.error).toContain("source URL");
    expect(!category.ok && category.error).toContain("category");
  });
});
