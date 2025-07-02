import type { Hotel } from "../types";
import { sampleReviews } from "./reviews.ts";

export const mockHotels: Hotel[] = [
  {
    id: "hotel1",
    name: "Sunrise Accessibility Hotel",
    desc: "The moist conditions of temperate rainforests generally have an understory of mosses, ferns and some shrubs and berries. Temperate rainforests can be temperate coniferous forests or temperate broadleaf and mixed forests.",
    latitude: 49.2827,
    longitude: -123.1207,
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
    startingPrice: "N/A",
    reviews: sampleReviews,
    accessibilityFeatures: [
      ["bathroom.rollInShower", "Roll-in Shower"],
      ["bathroom.toiletGrabBars", "Toilet Grab Bars"],
      ["bathroom.doorWidthOver32In", "Bathroom Door Width Over 32 Inches"],
      ["room.hotelDoorWidthOver32In", "Hotel Room Door Width Over 32 Inches"],
      ["room.freeSpaceUnderBed", "Free Space Under Bed"],
    ],
  },
  {
    id: "hotel2",
    name: "Downtown Wheelchair Suites",
    desc: "nada",
    latitude: 49.25,
    longitude: -123.1,
    image: "/hotel2.jpeg",
    link: "/hotels/hotel2",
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
    ],
    startingPrice: "N/A",
    reviews: [],
    accessibilityFeatures: [
      ["room.hotelDoorWidthOver32In", "Hotel Room Door Width Over 32 Inches"],
      ["room.freeSpaceUnderBed", "Free Space Under Bed"],
    ],
  },
  {
    id: "hotel3",
    name: "Quiet Retreat Inn",
    desc: "nada",
    latitude: 49.27,
    longitude: -123.11,
    image: "/hotel3.jpeg",
    link: "/hotels/hotel3",
    rooms: [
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
    ],
    startingPrice: "N/A",
    reviews: [],
    accessibilityFeatures: [
      ["bathroom.rollInShower", "Roll-in Shower"],
      ["room.freeSpaceUnderBed", "Free Space Under Bed"],
      ["room.smoothFlooring", "Smooth Flooring"],
    ],
  },
];

mockHotels.forEach((hotel) => {
  if (hotel.rooms.length > 0) {
    const minPrice = Math.min(...hotel.rooms.map((r) => r.pricePerNight));
    hotel.startingPrice = `$${minPrice}`;
  }
});
