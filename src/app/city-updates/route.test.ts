import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";

describe("legacy city updates redirect", () => {
  it("retains a valid city in the selection cookie", () => {
    const response = GET(new NextRequest("http://localhost:3000/city-updates?city=mumbai"));
    expect(response.headers.get("location")).toBe("http://localhost:3000/news");
    expect(response.cookies.get("townza-city")?.value).toBe("mumbai");
  });

  it("does not save an invalid city", () => {
    const response = GET(new NextRequest("http://localhost:3000/city-updates?city=unknown"));
    expect(response.cookies.get("townza-city")).toBeUndefined();
  });
});
