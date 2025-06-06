import type { Review } from "../types";
import { sampleReviews } from "./reviews.ts";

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

export const mockHotels: Hotel[] = [
  {
    id: "hotel1",
    name: "Sunrise Accessibility Hotel",
    desc: "The moist conditions of temperate rainforests generally have an understory of mosses, ferns and some shrubs and berries. Temperate rainforests can be temperate coniferous forests or temperate broadleaf and mixed forests.",
    latitude: 49.2827,
    longitude: -123.1207,
    pricePerNight: "$140",
    image: "/hotel1.jpeg",
    link: "/hotels/hotel1",
    rooms: [
      {
        id: "room0",
        name: "Room 1",
        desc: "Example description",
        pricePerNight: 140,
        image: "/room0.jpeg",
      },
      {
        id: "room1",
        name: "Room 2",
        desc: "",
        pricePerNight: 240,
        image: "/room1.jpeg",
      },
      {
        id: "room2",
        name: "Room 3",
        desc: "",
        pricePerNight: 310,
        image: "/room2.jpeg",
      },
      {
        id: "room3",
        name: "Room 4",
        desc: "",
        pricePerNight: 120,
        image: "/room2.jpeg",
      },
    ],
    reviews: sampleReviews,
    accessibilityFeatures: [
      ["bathroom.rollInShower", "Roll-in Shower"],
      ["bathroom.toiletGrabBars", "Toilet Grab Bars"],
      ["bathroom.doorWidthOver32In", 'Bathroom Door Width > 32"'],
      ["room.doorWidthOver32In", 'Room Door Width > 32"'],
      ["room.freeSpaceUnderBed", "Free Space Under Bed"],
    ],
  },
  {
    id: "hotel2",
    name: "Downtown Wheelchair Suites",
    desc: "nada",
    latitude: 49.25,
    longitude: -123.1,
    pricePerNight: "$180",
    image: "/hotel2.jpeg",
    link: "/hotels/hotel2",
    rooms: [],
    reviews: [],
    accessibilityFeatures: [],
  },
  {
    id: "hotel3",
    name: "Quiet Retreat Inn",
    desc: "nada",
    latitude: 49.27,
    longitude: -123.11,
    pricePerNight: "$200",
    image: "/hotel3.jpeg",
    link: "/hotels/hotel3",
    rooms: [],
    reviews: [],
    accessibilityFeatures: [],
  },
];
