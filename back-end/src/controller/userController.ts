import type { Request, Response } from "express";
import { UserModel, type IUser, type IUserInput } from "../models/user.ts";
import {
  createNewUser,
  deleteUser,
  getUserValueWithUId,
  updateUser,
} from "../services/userService.ts";
import { admin } from "../config/firebase-config.ts";
import xss from "xss";

export const createUser = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const userData = req.body as IUserInput;

    // sanitize user input for xss
    if (userData.firstName) userData.firstName = xss(userData.firstName);
    if (userData.lastName) userData.lastName = xss(userData.lastName);
    if (userData.phone) userData.phone = xss(userData.phone);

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
    return res.status(401).json({ message: "Authentication failed" });
  }

  const userData = req.body as Partial<IUserInput>;
  // sanitize user input for xss
  if (userData.firstName) userData.firstName = xss(userData.firstName);
  if (userData.lastName) userData.lastName = xss(userData.lastName);
  if (userData.phone) userData.phone = xss(userData.phone);

  const result = await updateUser(req.user._id, userData);

  return res.status(200).json({ result });
};

export const getAccessProfile = async (req: Request, res: Response) => {
  const user = await UserModel.findOne({ uid: req.params.uid })
    .select("accessibilityProfile accessibilityEnabled")
    .lean();
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({
    profile: user.accessibilityProfile ?? [],
    enabled: user.accessibilityEnabled ?? true,
  });
};

export const putAccessProfile = async (req: Request, res: Response) => {
  const profile: unknown = req.body; // expect string[]
  if (!Array.isArray(profile) || profile.some((x) => typeof x !== "string"))
    return res.status(400).json({ message: "Body must be string[]" });

  const user = await UserModel.findOneAndUpdate(
    { uid: req.params.uid },
    { accessibilityProfile: profile },
    { new: true },
  ).select("accessibilityProfile");
  res.json(user!.accessibilityProfile);
};

export const patchAccessProfile = async (req: Request, res: Response) => {
  const { add = [], remove = [] } = req.body as {
    add?: string[];
    remove?: string[];
  };

  const $addToSet =
    add.length > 0 ? { accessibilityProfile: { $each: add } } : {};
  const $pull =
    remove.length > 0 ? { accessibilityProfile: { $in: remove } } : {};

  const user = await UserModel.findOneAndUpdate(
    { uid: req.params.uid },
    { ...(add.length && { $addToSet }), ...(remove.length && { $pull }) },
    { new: true },
  ).select("accessibilityProfile");

  res.json(user!.accessibilityProfile);
};

export const toggleAccessProfile = async (req: Request, res: Response) => {
  const { enabled } = req.body as { enabled?: boolean };
  if (typeof enabled !== "boolean")
    return res.status(400).json({ message: "enabled must be boolean" });

  await UserModel.updateOne(
    { uid: req.params.uid },
    { accessibilityEnabled: enabled },
  );
  res.json({ enabled });
};
