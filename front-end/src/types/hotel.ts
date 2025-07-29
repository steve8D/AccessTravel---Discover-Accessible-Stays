import type { Room } from "./room.ts";

export interface Hotel {
  _id: string;
  name: string;
  desc: string;
  address: string;
  postal: string;
  city: string;
  image: string;
  stars: number;
  externalRating: number;
  externalReviewCount: number;
  accessibilityFeatures: { key: string; label: string }[];
  rooms: Room[];
  latitude: number;
  longitude: number;
  isAvailable?: boolean;
}
