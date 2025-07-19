import express from "express";
import {
  getAllReviewsByHotelId,
  createReviewsByUserId,
} from "../controller/reviewController";

const router = express.Router();

// GET all reviews based on hotelId
router.route("/hotel/:hotelId").get(async (req, res, next) => {
  try {
    await getAllReviewsByHotelId(req, res);
  } catch (error) {
    next(error);
  }
});

// CREATE a review
router.route("/user/:userId").post(async (req, res, next) => {
  try {
    await createReviewsByUserId(req, res);
  } catch (error) {
    next(error);
  }
});

export default router;
