import type { Hotel } from "./index.ts";
import type { SearchFilters } from "./searchFilters.ts";

export type SearchState = {
  filters: SearchFilters;
  isLoading: boolean;
  error: string | null;
  hotels: Hotel[];
};
