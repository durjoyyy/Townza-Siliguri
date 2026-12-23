import { cookies } from "next/headers";
import { getLiveCity, liveCities } from "../config/curationCities";

export const cityCookieName = "townza-city";
export const cityCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
};

export async function getSelectedCity() {
  const cookieStore = await cookies();
  return getLiveCity(cookieStore.get(cityCookieName)?.value) ?? liveCities[0];
}
