export const isUser = (user: unknown): user is User => {
  return (
    typeof user === "object" &&
    user !== null &&
    "_id" in user &&
    typeof user._id === "string" &&
    "uid" in user &&
    typeof user.uid === "string" &&
    "email" in user &&
    typeof user.email === "string" &&
    "phone" in user &&
    typeof user.phone === "string" &&
    "firstName" in user &&
    typeof user.firstName === "string" &&
    "lastName" in user
  );
};

export const isPartialUser = (
  partialUser: unknown,
): partialUser is Partial<User> => {
  if (!partialUser || typeof partialUser !== "object") {
    return false;
  }
  return ["_id", "uid", "email", "phone", "firstName", "lastName"].reduce(
    (acc, key) => {
      if (key in partialUser) {
        const value = (partialUser as Record<string, unknown>)[key];
        if (typeof value !== "string") {
          return false;
        }
      }
      return acc && true;
    },
    true,
  );
};

export interface User {
  _id: string;
  uid: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  accessibilityProfile?: string[];
  accessibilityEnabled?: boolean;
}
