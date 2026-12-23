import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieStore = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn() }));
const revalidate = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({ cookies: async () => cookieStore }));
vi.mock("next/cache", () => ({ revalidatePath: revalidate }));

import { getCurationCity } from "../config/curationCities";
import { getSelectedCity } from "../lib/selectedCity";
import { selectCity } from "./city-actions";

describe("city selection", () => {
  beforeEach(() => vi.clearAllMocks());

  it("persists a supported city and reads it back", async () => {
    const form = new FormData();
    form.set("city", "siliguri");
    await selectCity(form);
    expect(cookieStore.set).toHaveBeenCalledWith("townza-city", "siliguri", expect.objectContaining({ httpOnly: true, path: "/" }));
    expect(revalidate).toHaveBeenCalledWith("/", "layout");
    cookieStore.get.mockReturnValue({ value: "siliguri" });
    expect((await getSelectedCity()).slug).toBe("siliguri");
  });

  it("keeps cities that have not launched configured but unselectable", async () => {
    expect(getCurationCity("bengaluru")?.name).toBe("Bengaluru");
    const form = new FormData();
    form.set("city", "bengaluru");
    await expect(selectCity(form)).rejects.toThrow("Please choose a valid city.");
    cookieStore.get.mockReturnValue({ value: "bengaluru" });
    expect((await getSelectedCity()).slug).toBe("siliguri");
  });

  it("rejects invalid submissions and defaults an invalid cookie to Siliguri", async () => {
    const form = new FormData();
    form.set("city", "invalid");
    await expect(selectCity(form)).rejects.toThrow("Please choose a valid city.");
    expect(cookieStore.set).not.toHaveBeenCalled();
    cookieStore.get.mockReturnValue({ value: "invalid" });
    expect((await getSelectedCity()).slug).toBe("siliguri");
  });
});
