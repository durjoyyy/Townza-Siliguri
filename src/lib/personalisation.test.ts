import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("browser personalisation storage", () => {
  it("persists preferences, deduplicates recent views and resets", async () => {
    const stored = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    } });
    const store = await import("./personalisation");
    expect(store.setPreferences(["Restaurants", "Pubs"], "Sevoke Road")).toBe(true);
    for (let i = 0; i < 12; i++) store.addRecentlyViewed({ type: "place", id: `${i}`, slug: `${i}` });
    store.addRecentlyViewed({ type: "place", id: "5", slug: "5" });
    store.toggleSaved({ type: "place", id: "1", slug: "1" });
    const key = "townza-personalisation-v1";
    const data = JSON.parse(stored.get(key)!);
    expect(data.interests).toEqual(["Restaurants", "Pubs"]);
    expect(data.saved).toHaveLength(1);
    expect(data.recent).toHaveLength(10);
    expect(data.recent[0].id).toBe("5");
    expect(new Set(data.recent.map((item: { id: string }) => item.id)).size).toBe(10);
    store.clearAllPersonalData();
    expect(JSON.parse(stored.get(key)!).saved).toEqual([]);
  });

  it("reports invalid data and write failures without claiming success", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("window", { localStorage: {
      getItem: () => "{invalid",
      setItem: () => { throw new Error("storage unavailable"); },
    } });
    const store = await import("./personalisation");
    expect(store.setPreferences(["Pubs"], "")).toBe(false);
    expect(console.error).toHaveBeenCalledTimes(2);
  });
});
