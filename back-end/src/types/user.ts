import type { IUser } from "../models/user.ts";

export interface FullUser extends IUser {
  email: string;
}
