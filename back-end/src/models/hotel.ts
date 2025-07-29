import mongoose, { Document, Schema, Model, Types } from "mongoose";
import type { IRoom, IRoomInput, ISourceRoom } from "./room.ts";
import { isRoom } from "./room.ts";

// Interfaces for the structure of hotel data from LiteAPI external API
export interface ISourceHotelData {
  rooms: ISourceRoom[];
  // other fields in data object can be added here if needed later
}

export interface HotelApiResponse {
  data: ISourceHotelData;
}

export interface ApiError {
  error: {
    code: number;
    message: string;
  };
}

export const allAccessibilityFeatures: [string, string][] = [
  ["bathroom.rollInShower", "Roll-in Shower"],
  ["bathroom.toiletGrabBars", "Toilet Grab Bars"],
  ["bathroom.doorWidthOver32In", "Bathroom Door Width Over 32 Inches"],
  ["room.hotelDoorWidthOver32In", "Room Door Width Over 32 Inches"],
  ["room.freeSpaceUnderBed", "Free Space Under Bed"],
  ["room.smoothFlooring", "Smooth Flooring"],
  ["hotel.stepFreeEntrance", "Step-free Entrance"],
  ["bathroom.turningSpaceOver60In", "Turning Space Over 60 Inches"],
  ["bathroom.showerSeat", "Shower Seat"],
  ["room.bedHeightOver25In", "Bed Height Over 25 Inches"],
  ["room.bedHeightUnder25In", "Bed Height Under 25 Inches"],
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
  totalNumberOfRooms: number;
  deletedAt: string | null;
  chainId?: number;
}

// Interface for the structure of hotel data in application
export interface IHotelInput {
  _id: string;
  name: string;
  desc: string;
  longitude: number;
  latitude: number;
  address: string;
  postal: string;
  city: string;
  image: string;
  stars: number;
  externalRating: number;
  externalReviewCount: number;
  accessibilityFeatures: IAccessibilityFeature[];
  totalNumberofRooms: number;
  rooms: IRoomInput[];
}

export interface IAccessibilityFeature {
  key: string;
  label: string;
}

// Interface for mongodb type
export interface IHotel extends Document {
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
  accessibilityFeatures: IAccessibilityFeature[];
  rooms: Types.ObjectId[] | IRoom[];
  latitude: number;
  longitude: number;
  totalNumberofRooms: number;
}

const hotelSchema = new Schema<IHotel>(
  {
    _id: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    desc: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    postal: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    stars: {
      type: Number,
      required: true,
    },
    externalRating: {
      type: Number,
      required: true,
    },
    externalReviewCount: {
      type: Number,
      default: 0,
    },
    accessibilityFeatures: {
      type: [
        {
          key: { type: String, required: true },
          label: { type: String, required: true },
          _id: false,
        },
      ],
      default: [],
    },
    rooms: {
      type: [{ type: Schema.Types.ObjectId, ref: "Room" }],
      default: [],
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    totalNumberofRooms: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true, _id: false },
);

export const HotelModel: Model<IHotel> = mongoose.model<IHotel>(
  "Hotel",
  hotelSchema,
);

// Type guards to validate the structure of hotel data from LiteAPI
function isHotelData(value: unknown): value is ISourceHotelData {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Record<string, unknown>;
  return Array.isArray(data.rooms) && data.rooms.every(isRoom);
}

export function isHotelApiResponse(value: unknown): value is HotelApiResponse {
  if (typeof value !== "object" || value === null) return false;

  const response = value as Record<string, unknown>;
  return typeof response.data === "object" && isHotelData(response.data);
}

export function isApiError(obj: unknown): obj is ApiError {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "error" in obj &&
    typeof (obj as ApiError).error === "object" &&
    (obj as ApiError).error !== null &&
    "message" in (obj as ApiError).error
  );
}
