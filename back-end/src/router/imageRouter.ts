import express from "express";
import type { Request, Response, NextFunction } from "express";
import { getImageById } from "../controller/imageController";

const router = express.Router();

// Get an image by ID
router
  .route("/:fileId")
  .get(
    async (
      req: Request<{ fileId: string }>,
      res: Response,
      next: NextFunction,
    ) => {
      try {
        await getImageById(req, res);
      } catch (error) {
        next(error);
      }
    },
  );

export default router;
