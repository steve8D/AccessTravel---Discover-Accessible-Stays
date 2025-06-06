import type { Review } from "./review.ts";
import type { Room } from "./room.ts";

export interface Hotel {
  id: string;
  name: string;
  desc: string;
  latitude: number;
  longitude: number;
  pricePerNight: number;
  image: string;
  link: string;
  rooms: Room[];
  reviews: Review[];
  accessibilityFeatures: [string, string][];
}
