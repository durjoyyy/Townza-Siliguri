import { NextResponse, type NextRequest } from "next/server";
import { getCurationCity } from "../../config/curationCities";
import { cityCookieName, cityCookieOptions } from "../../lib/selectedCity";

export function GET(request: NextRequest) {
  const city = getCurationCity(request.nextUrl.searchParams.get("city"));
  const response = NextResponse.redirect(new URL("/news", request.url));
  if (city) response.cookies.set(cityCookieName, city.slug, cityCookieOptions);
  return response;
}
