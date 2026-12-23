"use client";

import { selectCity } from "@/app/city-actions";
import { liveCities, type CurationCity } from "@/config/curationCities";

export function CityPicker({ city }: { city: CurationCity }) {
  return (
    <form action={selectCity} className="city-picker-compact" aria-label="Choose your city"
      onSubmit={event => event.currentTarget.closest("details")?.removeAttribute("open")}>
      {liveCities.map(option => (
        <button key={option.slug} type="submit" name="city" value={option.slug} aria-pressed={option.slug === city.slug}>
          {option.name}
        </button>
      ))}
    </form>
  );
}

