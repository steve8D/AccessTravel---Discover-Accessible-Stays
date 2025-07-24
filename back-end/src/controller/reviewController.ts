import type { Request, Response } from "express";
import {
  fetchReviewsByHotelId,
  createNewReview,
} from "../services/reviewService";
import { uploadFileToGridFS } from "../services/fileUploadService";
import { updateReservationStatusById } from "../services/reservationService";
import mongoose from "mongoose";
import xss from "xss";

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

export const createReviewAndUpdateReservation = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  let session;

  try {
    const { userId } = req.params;
    const { reservationId } = req.body;

    if (!reservationId) {
      return res.status(400).json({
        success: false,
        message: "Reservation ID is required",
      });
    }

    // Parse review data
    let reviewData;
    if (req.body.reviewData) {
      try {
        reviewData = JSON.parse(req.body.reviewData);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: `${error}`,
        });
      }
    } else {
      // For reviews test units
      reviewData = req.body;
    }

    if (!reviewData.userId) {
      reviewData.userId = userId;
    } else if (reviewData.userId !== userId) {
      return res.status(400).json({
        success: false,
        message: "User ID in review data does not match the user ID in the URL",
      });
    }

    if (req.file) {
      try {
        const fileId = await uploadFileToGridFS(
          req.file.path,
          req.file.originalname,
          req.file.mimetype,
        );

        reviewData.thumbnailSrc = `${fileId}`;
        reviewData.thumbnailAlt =
          reviewData.thumbnailAlt || req.file.originalname;
      } catch (uploadError) {
        console.error("Error uploading image to GridFS:", uploadError);
      }
    }

    // sanitize user-supplied string fields
    if (reviewData.reviewText)
      reviewData.reviewText = xss(reviewData.reviewText || "");
    if (reviewData.thumbnailAlt)
      reviewData.thumbnailAlt = xss(reviewData.thumbnailAlt || "");

    try {
      session = await mongoose.startSession();
      session.startTransaction();
    } catch (sessionError) {
      console.warn(
        "Could not start MongoDB session, proceeding without transaction:",
        sessionError,
      );
    }

    const newReview = await createNewReview(reviewData);

    const updatedReservation = await updateReservationStatusById(
      reservationId,
      "reviewed",
    );

    if (!updatedReservation) {
      if (session) {
        await session.abortTransaction();
        session.endSession();
      }
      throw new Error("Reservation not found");
    }

    // If we have a session, commit the transaction
    if (session) {
      await session.commitTransaction();
      session.endSession();
    }

    return res.status(201).json({
      success: true,
      data: {
        review: newReview,
        reservation: updatedReservation,
      },
    });
  } catch (error) {
    // If we have a session and an error occurred, abort the transaction
    if (session) {
      try {
        await session.abortTransaction();
        session.endSession();
      } catch (sessionError) {
        console.error("Error aborting transaction:", sessionError);
      }
    }

    console.error("Error creating review and updating reservation:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to process review and update reservation",
    });
  }
};
