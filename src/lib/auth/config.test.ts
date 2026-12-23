import { describe, expect, it } from "vitest";
import { indianPhone, safeDestination } from "./config";

describe("authentication input validation", () => {
  it("accepts Indian mobile numbers and rejects invalid input", () => {
    expect(indianPhone("98765 43210")).toBe("+919876543210");
    expect(indianPhone("5876543210")).toBeNull();
    expect(indianPhone("+919876543210")).toBeNull();
    expect(indianPhone("98765-43210")).toBeNull();
    expect(indianPhone("987654321")).toBeNull();
  });

  it("only allows local post-login paths", () => {
    expect(safeDestination("/saved?tab=events")).toBe("/saved?tab=events");
    expect(safeDestination("https://example.com")).toBe("/my-townza");
    expect(safeDestination("//example.com/path")).toBe("/my-townza");
    expect(safeDestination("/\\example.com")).toBe("/my-townza");
    expect(safeDestination("/\nexample.com")).toBe("/my-townza");
  });
});
