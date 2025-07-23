import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUserInput {
  uid: string;
  firstName: string;
  lastName: string;
  phone: string;
  accessibilityProfile?: string[];
  accessibilityEnabled?: boolean;
}

export interface IUser extends Document {
  _id: string;
  uid: string;
  firstName: string;
  lastName: string;
  phone: string;
  accessibilityProfile?: string[];
  accessibilityEnabled?: boolean;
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
    accessibilityProfile: {
      type: [String],
      default: [],
      enum: [
        "bathroom.rollInShower",
        "bathroom.toiletGrabBars",
        "bathroom.doorWidthOver32In",
        "bathroom.turningSpaceOver60In",
        "bathroom.showerSeat",
        "room.hotelDoorWidthOver32In",
        "room.freeSpaceUnderBed",
        "room.smoothFlooring",
        "room.bedHeightOver25In",
        "room.bedHeightUnder25In",
        "hotel.stepFreeEntrance",
        "hotel.poolLift",
      ],
    },
    accessibilityEnabled: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const UserModel: Model<IUser> = mongoose.model<IUser>(
  "User",
  userSchema,
);
