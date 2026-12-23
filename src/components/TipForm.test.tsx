import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/cityTips", () => import("../lib/cityTips"));

import { TipForm } from "./TipForm";

describe("suggestion form availability", () => {
  it("shows all suggestion types but disables submissions when storage is unavailable", () => {
    const html = renderToStaticMarkup(<TipForm initialKind="place" submissionsAvailable={false} />);
    expect(html).toContain("Local update");
    expect(html).toContain("List my place");
    expect(html).toContain("Bring Townza to my city");
    expect(html).toContain("Nothing entered here will be sent or saved.");
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Submissions unavailable<\/button>/);
  });

  it("allows local submissions when storage is available", () => {
    const html = renderToStaticMarkup(<TipForm initialKind="event" submissionsAvailable />);
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Send it<\/button>/);
    expect(html).not.toContain("Submissions unavailable");
  });
});
