import type { Hotel } from "./index.ts";
import type { SearchFilters } from "./searchFilters.ts";

export type SearchState = {
  filters: SearchFilters;
  isFetchingHotels: boolean;
  searchError: string | null;
  hotels: Hotel[];
  locationSuggestions: LocationSuggestion[];
  isFetchingSuggestions: boolean;
  suggestionError: string | null;
};

export type LocationSuggestion = {
  type: "city" | "hotel";
  name: string;
};
