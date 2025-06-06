import type { SearchFilters } from "./searchFilters.ts";

export type SearchState = {
  filters: SearchFilters;
  isLoading: boolean;
  error: string | null;
};
