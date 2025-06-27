import { type AccessibilityFeatures } from "./accessibilityFeatures.ts";

export type SearchFilters = {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  accessibilityFeatures: AccessibilityFeatures[];
};
