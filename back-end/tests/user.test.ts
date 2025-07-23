import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import request from "supertest";
import express from "express";
import * as userService from "../src/services/userService.ts";
import userRouter from "../src/router/userRouter.ts";
import { UserModel } from "../src/models/user.ts";

vi.mock("../src/models/user", () => ({
  UserModel: {
    find: vi.fn(),
    findByIdAndDelete: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
    updateOne: vi.fn(),
    prototype: {
      save: vi.fn(),
    },
  },
}));


vi.mock("../src/services/userService.ts", async () => {
  const actual = await vi.importActual<
    typeof import("../src/services/userService.ts")
  >("../src/services/userService.ts");

  return {
    ...actual,
    authenticateToken: (req, _res, next) => {
      req.user = {
        _id: "12345",
        uid: "abcde",
        email: "test@test.com",
      };
      next();
    },
    checkIdMatch: (_req, _res, next) => next(),
  };
});

vi.mock("../src/config/firebase-config.ts", () => ({
  admin: {
    auth: () => ({
      deleteUser: vi.fn().mockResolvedValue(undefined),
    }),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/users", userRouter);

describe("User API", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("POST /api/users should create a new user", async () => {
    const mockUser = {
      _id: "123",
      uid: "abc",
      email: "test@test.com",
      firstName: "Test",
      lastName: "User",
      phone: "1234567890",
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.spyOn(userService, "createNewUser").mockResolvedValue(mockUser as any);

    const res = await request(app).post("/api/users").send({
      uid: "abc",
      firstName: "Test",
      lastName: "User",
      phone: "1234567890",
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual(mockUser);
  });

  it("POST /api/users should return 500 if required fields are missing", async () => {
    vi.spyOn(userService, "createNewUser").mockRejectedValue(
      new Error("Missing required fields: uid"),
    );

    const res = await request(app).post("/api/users").send({
      // uid: missing(!)
      firstName: "Test",
      lastName: "User",
      phone: "1234567890",
    });

    expect(res.body.success).toBe(false);
    expect(res.body.data.message).toContain("Missing required fields");
  });

  it("GET /api/users/:uid should return a user", async () => {
    const mockUser = {
      _id: "123",
      uid: "abc",
      firstName: "Test",
      lastName: "User",
      phone: "1234567890",
    };

    vi.spyOn(userService, "getUserValueWithUId").mockResolvedValue({
      success: true,
      user: mockUser,
    });

    const res = await request(app).get("/api/users/abc");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual(mockUser);
  });

  it("GET /api/users/:uid should handle user not found", async () => {
    vi.spyOn(userService, "getUserValueWithUId").mockResolvedValue({
      success: false,
      user: {},
    });

    const res = await request(app).get("/api/users/nonexistent");

    expect(res.body.data).toEqual({});
  });

  it("DELETE /api/users/:uid should delete a user", async () => {
    vi.spyOn(userService, "deleteUser").mockResolvedValue();

    const res = await request(app).delete("/api/users/abc");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.message).toBe("Deleted user");
  });

  it("DELETE /api/users/:uid should return 500 if deletion fails", async () => {
    vi.spyOn(userService, "deleteUser").mockRejectedValue(
      new Error("DB error"),
    );

    const res = await request(app).delete("/api/users/abc");

    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
  });

  it("PATCH /api/users/:uid should update a user's personal info", async () => {
    const updatedUserData = {
      firstName: "Updated",
      lastName: "User",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;
    vi.spyOn(userService, "updateUser").mockResolvedValue(updatedUserData);

    const res = await request(app)
      .patch("/api/users/abc")
      .send({ firstName: "Updated", lastName: "User" });

    expect(res.status).toBe(200);
    expect(res.body.result).toEqual(updatedUserData);
    expect(userService.updateUser).toHaveBeenCalledWith("12345", {
      firstName: "Updated",
      lastName: "User",
    });
  });

  it("PATCH /api/users/:uid should return 500 if update fails", async () => {
    vi.spyOn(userService, "updateUser").mockRejectedValue(
      new Error("DB error"),
    );

    const res = await request(app).patch("/api/users/abc").send({
      firstName: "Updated",
    });

    expect(res.status).toBe(500);
  });
});

describe("User accessibility profile routes", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("GET /api/users/:uid/access returns access profile and enabled", async () => {
    // Mock UserModel.findOne().select().lean()
    vi.spyOn(UserModel, "findOne").mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValueOnce({
        accessibilityProfile: ["room.doorWidthOver32In"],
        accessibilityEnabled: false,
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    const res = await request(app).get("/api/users/abc/access");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      profile: ["room.doorWidthOver32In"],
      enabled: false,
    });
  });

  it("GET /api/users/:uid/access returns 404 if not found", async () => {
    vi.spyOn(UserModel, "findOne").mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValueOnce(null),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    const res = await request(app).get("/api/users/abc/access");
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });

  it("PUT /api/users/:uid/access updates the access profile", async () => {
    const updatedProfile = ["hotel.stepFreeEntrance"];
    vi.spyOn(UserModel, "findOneAndUpdate").mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      // Return updated doc with new profile
      accessibilityProfile: updatedProfile,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    const res = await request(app)
      .put("/api/users/abc/access")
      .send(updatedProfile);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(updatedProfile);
  });

  it("PUT /api/users/:uid/access 400s on non-array", async () => {
    const res = await request(app)
      .put("/api/users/abc/access")
      .send({ foo: "bar" }); // not an array

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/must be string/i);
  });

  it("PATCH /api/users/:uid/access adds and/or removes from profile", async () => {
    // PATCH /api/users/:uid/access, e.g. { add: ["foo"], remove: ["bar"] }
    const updatedProfile = ["foo"];
    vi.spyOn(UserModel, "findOneAndUpdate").mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      accessibilityProfile: updatedProfile,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    const res = await request(app)
      .patch("/api/users/abc/access")
      .send({ add: ["foo"], remove: ["bar"] });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(updatedProfile);
  });

  it("PATCH /api/users/:uid/access/toggle updates enabled status", async () => {
    const updateMock = vi.spyOn(UserModel, "updateOne").mockResolvedValueOnce({
      acknowledged: false,
      matchedCount: 0,
      modifiedCount: 0,
      upsertedCount: 0,
      upsertedId: null,
    });
    const res = await request(app)
      .patch("/api/users/abc/access/toggle")
      .send({ enabled: false });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ enabled: false });
    expect(updateMock).toHaveBeenCalledWith(
      { uid: "abc" },
      { accessibilityEnabled: false },
    );
  });

  it("PATCH /api/users/:uid/access/toggle 400s on bad body", async () => {
    const res = await request(app)
      .patch("/api/users/abc/access/toggle")
      .send({ foo: "bar" });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/enabled must be boolean/i);
  });
});
