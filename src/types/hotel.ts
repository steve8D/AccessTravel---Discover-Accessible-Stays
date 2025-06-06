import type { Review } from "./review";

export interface Hotel {
  id: string;
  name: string;
  desc: string;
  latitude: number;
  longitude: number;
  pricePerNight: string;
  image: string;
  link: string;
  rooms: Room[];
  reviews: Review[];
  accessibilityFeatures: [string, string][];
}

export interface Room {
  id: string;
  name: string;
  desc: string;
  pricePerNight: number;
  image: string;
}
