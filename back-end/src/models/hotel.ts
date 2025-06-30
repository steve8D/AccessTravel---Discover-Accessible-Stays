import mongoose, { Document, Schema, Model, Types } from "mongoose";

export interface IRoomInput {
  name: string;
  pricePerNight: number;
  image: string;
  desc: string;
}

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
  rooms: IRoomInput[];
}

export interface IAccessibilityFeature {
  key: string;
  label: string;
}

export interface IRoom extends Document {
  name: string;
  desc: string;
  pricePerNight: number;
  image: string;
  hotel: string;
}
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
}

const roomSchema = new Schema<IRoom>(
  {
    name: {
      type: String,
      required: true,
    },
    desc: {
      type: String,
      required: true,
    },
    pricePerNight: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    hotel: {
      type: String,
      ref: "Hotel",
      required: true,
    },
  },
  { timestamps: true },
);

export const RoomModel: Model<IRoom> = mongoose.model<IRoom>(
  "Room",
  roomSchema,
);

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
  },
  { timestamps: true, _id: false },
);

export const HotelModel: Model<IHotel> = mongoose.model<IHotel>(
  "Hotel",
  hotelSchema,
);
