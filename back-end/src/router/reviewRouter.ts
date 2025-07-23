import express from "express";
import {
  getAllReviewsByHotelId,
  createReviewAndUpdateReservation,
} from "../controller/reviewController";
import { upload, handleUploadErrors } from "../middleware/uploadMiddleware";

const router = express.Router();

// GET all reviews based on hotelId
router
  .route("/hotel/:hotelId")
  .get(
    async (
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      try {
        await getAllReviewsByHotelId(req, res);
      } catch (error) {
        next(error);
      }
    },
  );

// CREATE a review and update reservation status
router
  .route("/user/:userId")
  .post(
    upload.single("image"),
    handleUploadErrors,
    async (
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      try {
        await createReviewAndUpdateReservation(req, res);
      } catch (error) {
        next(error);
      }
    },
  );

export default router;
