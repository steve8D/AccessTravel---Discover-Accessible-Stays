// to run script: `LITEAPI_KEY="YOUR_API_KEY" npx tsx ./scripts/transformHotels.ts

import * as fs from "node:fs";
import type {
  IHotelInput,
  IAccessibilityFeature,
  ISourceHotel,
} from "../src/models/hotel.ts";
import { allAccessibilityFeatures } from "../src/models/hotel.ts";
import type { IRoomInput } from "../src/models/room.ts";
import hotels from "../src/data/raw_hotel_data.json" with { type: "json" };
import { fetchRooms } from "../src/services/hotelServiceApi.ts";

/**
 * Generates a random subset of 4 to 12 accessibility features.
 * @returns An array of IAccessibilityFeature objects.
 */
function getRandomAccessibilityFeatures(): IAccessibilityFeature[] {
  const shuffled = [...allAccessibilityFeatures];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const count = Math.floor(Math.random() * (12 - 4 + 1)) + 4;
  const selectedFeatures = shuffled.slice(0, count);
  return selectedFeatures.map(([key, label]) => ({ key, label }));
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/**
 * Transforms raw source data into the IHotelInput format,
 * including fetching room data from an external API for each hotel.
 * @param sourceHotels An array of hotel objects from your raw data source.
 * @returns A Promise that resolves to an array of fully formatted hotels.
 */
export async function transformHotelData(
  sourceHotels: ISourceHotel[],
): Promise<IHotelInput[]> {
  const transformedHotels: IHotelInput[] = [];
  for (const hotel of sourceHotels) {
    console.time(`Fetching rooms for hotel ${hotel.id}`);

    const fetchedRooms: IRoomInput[] = await fetchRooms(hotel.id);

    const transformedHotel: IHotelInput = {
      _id: hotel.id,
      name: hotel.name,
      desc: hotel.hotelDescription,
      latitude: hotel.latitude,
      longitude: hotel.longitude,
      address: hotel.address,
      postal: hotel.zip,
      city: hotel.city,
      image: hotel.main_photo,
      stars: hotel.stars,
      externalRating: hotel.rating,
      externalReviewCount: hotel.reviewCount,
      accessibilityFeatures: getRandomAccessibilityFeatures(),
      rooms: fetchedRooms,
    };

    transformedHotels.push(transformedHotel);
    await sleep(250);
    console.timeEnd(`Fetching rooms for hotel ${hotel.id}`);
  }
  console.log(transformedHotels.length, "hotels");
  return transformedHotels;
}

const sourceData: ISourceHotel[] = hotels;
const transformedHotels = await transformHotelData(sourceData);

const jsonString = JSON.stringify(transformedHotels, null, 2);
fs.writeFileSync("transformed_data.json", jsonString);
