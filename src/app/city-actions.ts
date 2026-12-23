"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getLiveCity } from "../config/curationCities";
import { cityCookieName, cityCookieOptions } from "../lib/selectedCity";

export async function selectCity(formData: FormData) {
  const city = getLiveCity(formData.get("city"));
  if (!city) throw new Error("Please choose a valid city.");
  (await cookies()).set(cityCookieName, city.slug, cityCookieOptions);
  revalidatePath("/", "layout");
}
