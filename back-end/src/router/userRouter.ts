import express from "express";
import {
  createUser,
  deleteUserWithUId,
  updateUserWithUId,
  getUserWithUId,
} from "../controller/userController.ts";
import { authenticateToken, checkIdMatch } from "../services/userService.ts";

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    await createUser(req, res);
  } catch (error) {
    next(error);
  }
});

router.get("/:uid", async (req, res, next) => {
  try {
    await getUserWithUId(req, res);
  } catch (error) {
    next(error);
  }
});

router.delete(
  "/:uid",
  authenticateToken,
  checkIdMatch,
  async (req, res, next) => {
    try {
      await deleteUserWithUId(req, res);
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:uid",
  authenticateToken,
  checkIdMatch,
  async (req, res, next) => {
    try {
      await updateUserWithUId(req, res);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
