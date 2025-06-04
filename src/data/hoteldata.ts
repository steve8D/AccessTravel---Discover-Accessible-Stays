export interface Hotel {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  pricePerNight: string;
  image: string;
  link: string;
}

export const mockHotels: Hotel[] = [
  {
    id: "hotel1",
    name: "Sunrise Accessibility Hotel",
    latitude: 49.2827,
    longitude: -123.1207,
    pricePerNight: "$140",
    image: "/hotel1.jpeg",
    link: "/hotels/hotel1",
  },
  {
    id: "hotel2",
    name: "Downtown Wheelchair Suites",
    latitude: 49.25,
    longitude: -123.1,
    pricePerNight: "$180",
    image: "/hotel2.jpeg",
    link: "/hotels/hotel2",
  },
  {
    id: "hotel3",
    name: "Quiet Retreat Inn",
    latitude: 49.27,
    longitude: -123.11,
    pricePerNight: "$200",
    image: "/hotel3.jpeg",
    link: "/hotels/hotel3",
  },
];
