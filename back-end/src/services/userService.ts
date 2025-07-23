import { type IUser, type IUserInput, UserModel } from "../models/user.ts";
import type { NextFunction, Request, Response } from "express";
import { admin } from "../config/firebase-config.ts";
import type { FullUser } from "../types/user.ts";

export const createNewUser = async (userData: IUserInput): Promise<IUser> => {
  const requiredFields = ["uid"];

  const missingFields = requiredFields.filter((field) => !(field in userData));

  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
  }

  if (!(await checkIfUserExists(userData.uid))) {
    throw new Error("User ID does not exist in firebase");
  }

  const newUserData = {
    uid: userData.uid,
    firstName: userData.firstName,
    lastName: userData.lastName,
    phone: userData.phone,
  };

  const newUser = new UserModel(newUserData);
  return await newUser.save();
};

export const deleteUser = async (id: string) => {
  await UserModel.findByIdAndDelete(id);
};

export const updateUser = async (id: string, userData: Partial<IUserInput>) => {
  const updateUserData: Partial<IUser> = {
    firstName: userData.firstName,
    lastName: userData.lastName,
    phone: userData.phone,
    accessibilityProfile: userData.accessibilityProfile,
    accessibilityEnabled: userData.accessibilityEnabled,
  };

  const updatedUser = await UserModel.findByIdAndUpdate(
    id,
    { $set: updateUserData },
    { new: true, runValidators: true },
  );

  return updatedUser;
};

export async function getUserValueWithUId(
  uid: string,
): Promise<{ success: boolean; user: object }> {
  try {
    const queryResults = await UserModel.find({ uid: uid }).exec();
    if (queryResults.length <= 0) {
      return { success: false, user: {} };
    }
    const user = queryResults[0];
    return { success: true, user: user };
  } catch {
    return { success: false, user: {} };
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.get("authorization");
  const token = authHeader && authHeader.split(" ")[1];
  if (token == null) {
    //  send a response body to avoid hanging
    res.status(401).json({ message: "Missing auth token" });
    return;
  }
  try {
    const decodeValue = await admin.auth().verifyIdToken(token);
    const queryResults = await UserModel.find({ uid: decodeValue.uid }).lean();
    if (queryResults.length <= 0) {
      res.status(401).json({ message: "User not found" });
      return;
    }
    const fullUser = {
      ...(queryResults[0] as IUser),
      email: decodeValue.email,
    };
    req.user = fullUser as FullUser;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
    return;
  }
};

export const checkIdMatch = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { uid } = req.params;
  if (!req.user || uid != req.user.uid) {
    res.status(403).json({});
    return;
  }
  next();
};

async function checkIfUserExists(uid: string): Promise<boolean> {
  try {
    await admin.auth().getUser(uid);
    return true;
  } catch {
    return false;
  }
}
