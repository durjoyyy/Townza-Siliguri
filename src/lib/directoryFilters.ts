export type DirectoryQuery = {
  category?: string | string[]; q?: string | string[]; area?: string | string[]; feature?: string | string[];
  when?: string | string[]; price?: string | string[]; status?: string | string[];
  from?: string | string[]; to?: string | string[];
};

export function readFilters(params: DirectoryQuery) {
  const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  return {
    query: first(params.q), category: first(params.category), area: first(params.area), feature: first(params.feature),
    when: first(params.when), price: first(params.price), status: first(params.status),
    from: first(params.from), to: first(params.to),
  };
}
