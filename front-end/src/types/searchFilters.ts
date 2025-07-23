import type { LocationSuggestion } from "./searchState.ts";

export type SearchFilters = {
  location: LocationSuggestion | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  accessibilityFeatures: string[];
};
