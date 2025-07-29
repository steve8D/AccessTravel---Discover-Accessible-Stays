import mongoose, { Document, Schema, Model, Types } from "mongoose";
import type { IAccessibilityFeature } from "./hotel.ts";

// Interfaces for the structure of hotel room data from LiteAPI external API
export interface ISourceRoomPhoto {
  url: string;
  imageDescription: string;
  imageClass1: string;
  imageClass2: string;
  failoverPhoto: string;
  mainPhoto: boolean;
  score: number;
  classId: number;
  classOrder: number;
  hd_url: string;
}

export interface ISourceRoomAmenity {
  amenitiesId: number;
  name: string;
  sort: number;
}

export interface ISourceBedType {
  quantity: number;
  bedType: string;
  bedSize: string;
}

export interface ISourceRoom {
  id: number;
  roomName: string;
  description: string;
  roomSizeSquare: number;
  roomSizeUnit: string;
  hotelId: string;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  bedTypes: ISourceBedType[];
  roomAmenities: ISourceRoomAmenity[];
  photos: ISourceRoomPhoto[];
}

// Interface for the structure of room data in application
export interface IRoomInput {
  roomName: string;
  pricePerNight: number;
  images: IRoomImage[];
  description: string;
  maxOccupancy: number;
  maxAdults: number;
  maxChildren: number;
  roomSizeSquare: number;
  totalRooms: number;
}

// Interfaces for mongodb type
interface IRoomImage {
  url: string;
  imageDescription: string;
  mainPhoto: boolean;
}

export interface IRoom extends Document {
  _id: Types.ObjectId;
  roomName: string;
  description: string;
  pricePerNight: number;
  images: IRoomImage[];
  maxOccupancy: number;
  maxAdults: number;
  maxChildren: number;
  roomSizeSquare: number;
  hotelId: string;
  totalRooms: number;
  accessibilityFeatures: IAccessibilityFeature[];
}

const roomImageSchema = new Schema<IRoomImage>(
  {
    url: { type: String, required: true },
    imageDescription: { type: String },
    mainPhoto: { type: Boolean, required: true },
  },
  { _id: false },
);

const roomSchema = new Schema<IRoom>(
  {
    roomName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    pricePerNight: {
      type: Number,
      required: true,
    },
    images: {
      type: [roomImageSchema],
      required: true,
    },
    maxOccupancy: {
      type: Number,
      required: true,
    },
    maxAdults: {
      type: Number,
      required: true,
    },
    maxChildren: {
      type: Number,
      required: true,
    },
    roomSizeSquare: {
      type: Number,
      required: true,
    },
    totalRooms: {
      type: Number,
      required: true,
    },
    hotelId: {
      type: String,
      ref: "Hotel",
      required: true,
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
  },
  { timestamps: true },
);

export const RoomModel: Model<IRoom> = mongoose.model<IRoom>(
  "Room",
  roomSchema,
);

export function isIRoom(value: unknown): value is IRoom {
  if (typeof value !== "object" || value === null) return false;

  const room = value as Record<string, unknown>;

  return (
    typeof room.roomName === "string" &&
    typeof room.description === "string" &&
    typeof room.pricePerNight === "number" &&
    Array.isArray(room.images) &&
    typeof room.maxOccupancy === "number" &&
    typeof room.maxAdults === "number" &&
    typeof room.maxChildren === "number" &&
    typeof room.roomSizeSquare === "number" &&
    typeof room.totalRooms === "number" &&
    typeof room.hotelId === "string"
  );
}

// Type guards to validate the structure of hotel data from LiteAPI
function isRoomPhoto(value: unknown): value is ISourceRoomPhoto {
  if (typeof value !== "object" || value === null) return false;

  const photo = value as Record<string, unknown>;
  return typeof photo.url === "string" && typeof photo.mainPhoto === "boolean";
}

function isRoomAmenity(value: unknown): value is ISourceRoomAmenity {
  if (typeof value !== "object" || value === null) return false;

  const amenity = value as Record<string, unknown>;
  return (
    typeof amenity.amenitiesId === "number" && typeof amenity.name === "string"
  );
}

function isBedType(value: unknown): value is ISourceBedType {
  if (typeof value !== "object" || value === null) return false;

  const bedType = value as Record<string, unknown>;
  return (
    typeof bedType.quantity === "number" && typeof bedType.bedType === "string"
  );
}

export function isRoom(value: unknown): value is ISourceRoom {
  if (typeof value !== "object" || value === null) return false;

  const room = value as Record<string, unknown>;

  if (
    !(
      typeof room.id === "number" &&
      typeof room.roomName === "string" &&
      Array.isArray(room.bedTypes) &&
      Array.isArray(room.roomAmenities) &&
      Array.isArray(room.photos)
    )
  ) {
    return false;
  }

  return (
    room.bedTypes.every(isBedType) &&
    room.roomAmenities.every(isRoomAmenity) &&
    room.photos.every(isRoomPhoto)
  );
}
