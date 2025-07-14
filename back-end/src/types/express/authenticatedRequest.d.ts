import type { FullUser } from "../user.ts";

export declare module "express-serve-static-core" {
  interface Request {
    user?: FullUser;
  }
}
