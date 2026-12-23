import { SearchBox } from "./personal/SearchExperience";

export function CitySearch({ query = "" }: { query?: string }) {
  return (
    <SearchBox initial={query} />
  );
}
