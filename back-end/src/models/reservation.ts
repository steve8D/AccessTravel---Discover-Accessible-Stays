import mongoose, { Document, Schema, Model, Types } from "mongoose";

export interface Reservation {
  id: string;
  userId: string | Types.ObjectId;
  hotelId: string;
  hotelName: string;
  roomId: string | Types.ObjectId;
  roomName: string;
  checkInDate: string; // YYYY-MM-DD format
  checkOutDate: string; // YYYY-MM-DD format
  totalPrice: number;
  status: ReservationStatus;
  guestDetails: {
    primaryGuest: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
    };
  };
  specialRequests: string;
  accessibilityNeeds: string[];
  creditCardLast4Digits?: string;
  guests?: number;
  rooms?: number;
}

export type ReservationStatus =
  | "confirmed"
  | "checked_out"
  | "reviewed"
  | "pending_cancellation";

// Mongoose Document interface
export interface IReservation extends Document {
  userId: Types.ObjectId;
  hotelId: string;
  hotelName: string;
  roomId: string | Types.ObjectId;
  roomName: string;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: ReservationStatus;
  guestDetails: {
    primaryGuest: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
    };
  };
  specialRequests: string;
  accessibilityNeeds: string[];
  creditCardLast4Digits?: string;
  guests?: number;
  rooms?: number;
}

// Mongoose Schema
const reservationSchema = new Schema<IReservation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    hotelId: {
      type: String,
      required: true,
    },
    hotelName: {
      type: String,
      required: true,
    },
    roomId: {
      type: Schema.Types.ObjectId || String,
      ref: "Room",
      required: true,
    },
    roomName: {
      type: String,
      required: true,
    },
    checkInDate: {
      type: String,
      required: true,
    },
    checkOutDate: {
      type: String,
      required: true,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["confirmed", "checked_out", "reviewed"],
      default: "confirmed",
    },
    guestDetails: {
      primaryGuest: {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
      },
      _id: false,
    },
    specialRequests: {
      type: String,
      default: "",
    },
    accessibilityNeeds: {
      type: [String],
      default: [],
    },
    creditCardLast4Digits: {
      type: String,
      required: false,
    },
    guests: {
      type: Number,
      required: false,
    },
    rooms: {
      type: Number,
      required: false,
    },
  },
  { timestamps: true },
);

export const ReservationModel: Model<IReservation> =
  mongoose.model<IReservation>("Reservation", reservationSchema);
