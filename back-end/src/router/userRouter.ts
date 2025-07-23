import express from "express";
import {
  createUser,
  deleteUserWithUId,
  updateUserWithUId,
  getUserWithUId,
  getAccessProfile,
  patchAccessProfile,
  putAccessProfile,
  toggleAccessProfile,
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

router.get(
  "/:uid/access",
  authenticateToken,
  checkIdMatch,
  async (req, res, next) => {
    try {
      await getAccessProfile(req, res);
    } catch (error) {
      next(error);
    }
  },
);

router.put(
  "/:uid/access",
  authenticateToken,
  checkIdMatch,
  async (req, res, next) => {
    try {
      await putAccessProfile(req, res);
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:uid/access",
  authenticateToken,
  checkIdMatch,
  async (req, res, next) => {
    try {
      await patchAccessProfile(req, res);
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/:uid/access/toggle",
  authenticateToken,
  checkIdMatch,
  async (req, res, next) => {
    try {
      await toggleAccessProfile(req, res);
    } catch (error) {
      next(error);
    }
  },
);
export default router;
