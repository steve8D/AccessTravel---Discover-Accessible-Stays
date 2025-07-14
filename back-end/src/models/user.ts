import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUserInput {
  uid: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface IUser extends Document {
  _id: string;
  uid: string;
  firstName: string;
  lastName: string;
  phone: string;
}

const userSchema = new Schema<IUser>(
  {
    uid: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      required: false,
    },
    lastName: {
      type: String,
      required: false,
    },
    phone: {
      type: String,
      required: false,
    },
  },
  { timestamps: true },
);

export const UserModel: Model<IUser> = mongoose.model<IUser>(
  "User",
  userSchema,
);
