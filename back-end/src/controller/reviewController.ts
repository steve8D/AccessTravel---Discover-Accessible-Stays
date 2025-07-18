import type { Request, Response } from "express";
import {
  fetchReviewsByHotelId,
  createNewReview,
} from "../services/reviewService";

export const getAllReviewsByHotelId = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { hotelId } = req.params;
    const hotelReviews = await fetchReviewsByHotelId(hotelId);

    return res.status(200).json({
      success: true,
      data: hotelReviews,
    });
  } catch (error) {
    console.error("Error creating review:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create review",
    });
  }
};

export const createReviewsByUserId = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { userId } = req.params;
    const reviewData = req.body;

    // Ensure the review is associated with the user
    if (!reviewData.userId) {
      reviewData.userId = userId;
    } else if (reviewData.userId !== userId) {
      return res.status(400).json({
        success: false,
        message: "User ID in review data does not match the user ID in the URL",
      });
    }

    const newReview = await createNewReview(reviewData);

    return res.status(201).json({
      success: true,
      data: newReview,
    });
  } catch (error) {
    console.error("Error creating review:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create review",
    });
  }
};
