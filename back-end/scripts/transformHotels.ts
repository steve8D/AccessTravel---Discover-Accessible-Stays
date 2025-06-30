// run script with `npx ts-node ./scripts/transformHotels.ts > transformed_data.json`

import type {
  IHotelInput,
  IRoomInput,
  IAccessibilityFeature,
} from "../src/models/hotel.ts";
import hotels from "../src/data/raw_hotel_data.json" with { type: "json" };

const allAccessibilityFeatures: [string, string][] = [
  ["bathroom.rollInShower", "Roll-in Shower"],
  ["bathroom.toiletGrabBars", "Toilet Grab Bars"],
  ["bathroom.doorWidthOver32In", 'Bathroom Door Width > 32"'],
  ["room.doorWidthOver32In", 'Room Door Width > 32"'],
  ["room.freeSpaceUnderBed", "Free Space Under Bed"],
  ["room.smoothFlooring", "Smooth Flooring"],
  ["hotel.stepFreeEntrance", "Step-free Entrance"],
  ["bathroom.turningSpaceOver60In", 'Turning Space Over 60"'],
  ["bathroom.showerSeat", "Shower Seat"],
  ["room.bedHeightOver25In", 'Bed Height Over 25"'],
  ["room.bedHeightUnder25In", 'Bed Height Under 25"'],
  ["hotel.poolLift", "Pool Lift"],
];

export interface ISourceHotel {
  id: string;
  name: string;
  hotelDescription: string;
  hotelTypeId: number;
  chain?: string;
  currency: string;
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  address: string;
  zip: string;
  main_photo: string;
  thumbnail: string;
  stars: number;
  rating: number;
  reviewCount: number;
  facilityIds: number[];
  accessibilityAttributes: object;
  deletedAt: string | null;
  chainId?: number;
}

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

/**
 * Transforms an array of raw source hotel data into the IHotelInput format.
 * @param sourceHotels An array of hotel objects from your raw data source.
 * @returns An array of hotels formatted as IHotelInput.
 */
export function transformHotelData(
  sourceHotels: ISourceHotel[],
): IHotelInput[] {
  return sourceHotels.map((hotel) => {
    // Create the new object by mapping fields
    const transformedHotel: IHotelInput = {
      _id: hotel.id,
      name: hotel.name,
      desc: hotel.hotelDescription,
      longitude: hotel.longitude,
      latitude: hotel.latitude,
      address: hotel.address,
      postal: hotel.zip,
      city: hotel.city,
      image: hotel.main_photo,
      stars: hotel.stars,
      externalRating: hotel.rating,
      externalReviewCount: hotel.reviewCount,
      accessibilityFeatures: getRandomAccessibilityFeatures(),

      // Provide the same rooms data for all hotels for now
      rooms: [
        {
          name: "Deluxe Queen Room",
          pricePerNight: 183,
          image:
            "https://static.cupid.travel/rooms-large-pictures/394973414.jpg",
          desc: "Providing free toiletries and bathrobes, this double room includes a private bathroom with a bath, a shower and a hairdryer. The air-conditioned double room provides a flat-screen TV with cable channels, a minibar, a tea and coffee maker, heating as well as city views. The unit offers 2 beds.",
        } as IRoomInput,
        {
          name: "Superior King Room",
          pricePerNight: 210,
          image:
            "https://static.cupid.travel/rooms-large-pictures/208738738.jpg",
          desc: "The double room features air conditioning, a tea and coffee maker, as well as a private bathroom boasting a bath and a hairdryer. The double room provides a wardrobe, a safe deposit box, parquet floors, heating and a flat-screen TV with cable channels. The unit has 1 bed.",
        } as IRoomInput,
      ],
    };

    return transformedHotel;
  });
}

const sourceData: ISourceHotel[] = hotels;
const transformedHotels = transformHotelData(sourceData);

// Log the result to see the output
console.log(JSON.stringify(transformedHotels, null, 2));
