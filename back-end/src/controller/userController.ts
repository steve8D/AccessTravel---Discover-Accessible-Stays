import type { Request, Response } from "express";
import type { IUser, IUserInput } from "../models/user.ts";
import {
  createNewUser,
  deleteUser,
  getUserValueWithUId,
  updateUser,
} from "../services/userService.ts";
import { admin } from "../config/firebase-config.ts";

export const createUser = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const userData = req.body as IUserInput;
    const newUser = await createNewUser(userData);
    return res.status(201).json({ success: true, data: newUser });
  } catch (error) {
    console.error("Error creating user:", error);

    if (
      error instanceof Error &&
      error.message.includes("Missing required fields")
    ) {
      return res
        .status(400)
        .json({ success: false, data: { message: error.message } });
    }
    return res.status(500).json({
      success: false,
      data: { message: "Failed to create user" + (error as Error).message },
    });
  }
};

export const getUserWithUId = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const { uid } = req.params;

  try {
    const user = (await getUserValueWithUId(uid)).user as IUser;
    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({
      success: false,
      data: { message: "Failed to get user " + (error as Error).message },
    });
  }
};

export const deleteUserWithUId = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  if (!req.user) {
    return res
      .status(400)
      .json({ success: false, data: { message: "No token provided" } });
  }

  try {
    await deleteUser(req.user._id); // delete in db
    await admin.auth().deleteUser(req.user.uid); // delete on firebase
    return res
      .status(200)
      .json({ success: true, data: { message: "Deleted user" } });
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({
      success: false,
      data: { message: "Failed to delete user" + (error as Error).message },
    });
  }
};

export const updateUserWithUId = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  if (!req.user) {
    return res
      .status(400)
      .json({ success: false, data: { message: "No token provided" } });
  }

  try {
    const userData = req.body as Partial<IUserInput>;
    await updateUser(req.user._id, userData);
    return res
      .status(200)
      .json({ success: true, data: { message: "Updated user" } });
  } catch (error) {
    console.error("Error updating user:", error);

    return res.status(500).json({
      success: false,
      data: { message: "Failed to update user" + (error as Error).message },
    });
  }
};
