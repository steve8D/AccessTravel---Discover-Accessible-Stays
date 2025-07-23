import { describe, it, expect, vi, afterEach, Mock } from "vitest";
import request from "supertest";
import express from "express";
import hotelRoutes from "../src/router/hotelRouter";
import { HotelModel } from "../src/models/hotel";

// Mock the hotel model
vi.mock("../src/models/hotel", () => ({
  HotelModel: {
    distinct: vi.fn(),
    find: vi.fn().mockReturnThis(),
    findById: vi.fn().mockReturnThis(),
    populate: vi.fn().mockReturnThis(),
    exec: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/hotels", hotelRoutes);

describe("Hotel routes", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/hotels/cities returns unique city names", async () => {
    (HotelModel.distinct as Mock).mockResolvedValue(["Montreal", "Toronto"]);

    const res = await request(app).get("/api/hotels/cities");

    expect(res.status).toBe(200);
    expect(res.body).toContain("Montreal");
    expect(res.body).toContain("Toronto");
    expect(res.body).not.toContain("Mumbai");
  });

  it("GET /api/hotels/search returns filtered hotels with city", async () => {
    (HotelModel.find as unknown as Mock).mockReturnValue({
      populate: vi.fn().mockResolvedValue([{ name: "Fake Hotel" }]),
    });

    const res = await request(app).get("/api/hotels/search?city=Montreal");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ name: "Fake Hotel" }]);
  });

  it("GET /api/hotels/search returns filtered hotels by hotel name", async () => {
    (HotelModel.find as unknown as Mock).mockReturnValue({
      populate: vi.fn().mockResolvedValue([{ name: "Hotel One" }]),
    });

    const res = await request(app).get("/api/hotels/search?name=Hotel One");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ name: "Hotel One" }]);
  });

  it("GET /api/hotels/:id returns hotel if found", async () => {
    (HotelModel.findById as Mock).mockReturnValue({
      populate: vi.fn().mockResolvedValue({ name: "Hotel One" }),
    });

    const res = await request(app).get("/api/hotels/12345");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ name: "Hotel One" });
  });

  it("GET /api/hotels/:id returns 404 if hotel not found", async () => {
    (HotelModel.findById as Mock).mockReturnValue({
      populate: vi.fn().mockResolvedValue(null),
    });

    const res = await request(app).get("/api/hotels/999");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "Hotel not found" });
  });
});
