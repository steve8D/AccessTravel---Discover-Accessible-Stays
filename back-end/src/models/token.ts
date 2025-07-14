import mongoose, { Document, Model, Schema } from "mongoose";

export interface IToken extends Document {
  _id: string;
  token: string;
}

const tokenSchema = new Schema<IToken>(
  {
    token: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

export const TokenModel: Model<IToken> = mongoose.model<IToken>(
  "Token",
  tokenSchema,
);
