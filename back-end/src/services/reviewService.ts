import type { Review } from "../models/review";
import { ReviewModel } from "../models/review";
import { connectToDatabase } from "../utils/database.ts";

export async function fetchReviewsByHotelId(hotelId: string) {
  await connectToDatabase();
  return ReviewModel.find({ hotelId }).lean();
}

export async function createNewReview(reviewData: Review) {
  await connectToDatabase();

  const newReview = new ReviewModel(reviewData);
  return await newReview.save();
}
