import mongoose, { Document, Schema, Model, Types } from "mongoose";

export type Review = {
  hotelId: string;
  roomId: string;
  userId?: string | Types.ObjectId;
  firstName: string;
  lastInitial: string;
  rating: number;
  reviewText: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  availableAccessibilityFeatures: string[];
  unavailableAccessibilityFeatures: string[];
  createdAt?: string;
};

export interface IReview extends Document {
  hotelId: string;
  roomId: string;
  userId?: string | Types.ObjectId;
  firstName: string;
  lastInitial: string;
  rating: number;
  reviewText: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  availableAccessibilityFeatures: string[];
  unavailableAccessibilityFeatures: string[];
}

const reviewSchema = new Schema<IReview>(
  {
    hotelId: {
      type: String,
      required: true,
    },
    roomId: {
      type: String,
      required: true,
    },
    userId: {
      type: String || Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    firstName: {
      type: String,
      required: true,
    },
    lastInitial: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      required: true,
    },
    reviewText: {
      type: String,
      required: true,
    },
    thumbnailSrc: {
      type: String,
      required: true,
    },
    thumbnailAlt: {
      type: String,
      required: true,
    },
    availableAccessibilityFeatures: {
      type: [String],
      default: [],
    },
    unavailableAccessibilityFeatures: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export const ReviewModel: Model<IReview> = mongoose.model<IReview>(
  "Review",
  reviewSchema,
);
