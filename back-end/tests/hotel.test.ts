import { describe, it, expect, vi, afterEach, Mock } from "vitest";
import request from "supertest";
import express from "express";
import hotelRoutes from "../src/router/hotelRouter";
import { HotelModel } from "../src/models/hotel";
import { Types } from "mongoose";
import { fetchReservationsByRoomIdInDateRange } from "../src/services/reservationService";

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

// Mock external service and utility functions
vi.mock("../src/services/reservationService", () => ({
  fetchReservationsByRoomIdInDateRange: vi.fn(),
}));

vi.mock("../src/utils/typeGuards", () => ({
  isIRoom: vi.fn(() => true), // Assume type guard always passes for valid rooms
}));

const app = express();
app.use(express.json());
app.use("/api/hotels", hotelRoutes);

describe("Hotel routes", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/hotels/cities", () => {
    it("should return unique city names", async () => {
      (HotelModel.distinct as Mock).mockResolvedValue(["Montreal", "Toronto"]);

      const res = await request(app).get("/api/hotels/cities");

      expect(res.status).toBe(200);
      expect(res.body).toContain("Montreal");
      expect(res.body).toContain("Toronto");
      expect(res.body).not.toContain("Mumbai");
    });
  });

  describe("GET /api/hotels/search", () => {
    it("should return filtered hotels with city", async () => {
      (HotelModel.find as unknown as Mock).mockReturnValue({
        populate: vi.fn().mockResolvedValue([{ name: "Fake Hotel" }]),
      });

      const res = await request(app).get("/api/hotels/search?city=Montreal");

      expect(res.status).toBe(200);
      expect(res.body).toEqual([{ name: "Fake Hotel" }]);
    });

    it("should return filtered hotels by hotel name", async () => {
      (HotelModel.find as unknown as Mock).mockReturnValue({
        populate: vi.fn().mockResolvedValue([{ name: "Hotel One" }]),
      });

      const res = await request(app).get("/api/hotels/search?name=Hotel One");

      expect(res.status).toBe(200);
      expect(res.body).toEqual([{ name: "Hotel One" }]);
    });
  });

  describe("GET /api/hotels/:id", () => {
    it("should return hotel if found", async () => {
      (HotelModel.findById as Mock).mockReturnValue({
        populate: vi.fn().mockResolvedValue({ name: "Hotel One" }),
      });

      const res = await request(app).get("/api/hotels/12345");

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ name: "Hotel One" });
    });

    it("should return 404 if hotel not found", async () => {
      (HotelModel.findById as Mock).mockReturnValue({
        populate: vi.fn().mockResolvedValue(null),
      });

      const res = await request(app).get("/api/hotels/999");

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: "Hotel not found" });
    });
  });

  describe("GET /api/hotels/locations", () => {
    it("should return unique cities when no search query is provided", async () => {
      const mockCities = ["New York", "London", "Tokyo"];
      (HotelModel.distinct as Mock).mockResolvedValue(mockCities);

      const res = await request(app).get("/api/hotels/locations");

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([
        { type: "city", name: "New York" },
        { type: "city", name: "London" },
        { type: "city", name: "Tokyo" },
      ]);
    });

    it("should return matching hotels and cities when a search query is provided", async () => {
      const mockHotels = [{ name: "Grand Hotel" }];
      const mockCities = [{ city: "Grand Rapids" }];

      (HotelModel.find as Mock).mockImplementation((query) => {
        if (query.name) {
          return {
            limit: () => ({
              select: () => Promise.resolve(mockHotels),
            }),
          };
        }
        if (query.city) {
          return {
            limit: () => ({
              select: () => Promise.resolve(mockCities),
            }),
          };
        }
        return {
          limit: () => ({
            select: () => Promise.resolve([]),
          }),
        };
      });

      const res = await request(app).get("/api/hotels/locations?search=Grand");

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ type: "hotel", name: "Grand Hotel" }),
          expect.objectContaining({ type: "city", name: "Grand Rapids" }),
        ]),
      );
    });

    it("should return an empty array when no results are found for query", async () => {
      (HotelModel.find as Mock).mockReturnValue({
        limit: () => ({
          select: () => Promise.resolve([]),
        }),
      });

      const res = await request(app).get(
        "/api/hotels/locations?search=Unknown",
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it("should handle errors gracefully", async () => {
      (HotelModel.distinct as Mock).mockRejectedValue(
        new Error("Database error"),
      );

      const res = await request(app).get("/api/hotels/locations");

      expect(res.status).toBe(500);
      expect(res.body).toEqual({
        message: "An error occurred during the search.",
      });
    });
  });

  describe("GET /api/hotels/:hotelId/availability", () => {
    const checkInDate = "2025-08-01";
    const checkOutDate = "2025-08-05";

    it("should return room availability for a given hotel and date range", async () => {
      const hotelId = new Types.ObjectId().toHexString();
      const roomId1 = new Types.ObjectId();
      const roomId2 = new Types.ObjectId();

      const mockHotel = {
        _id: hotelId,
        rooms: [
          {
            _id: roomId1,
            roomName: "Deluxe Suite",
            description: "A lovely suite.",
            pricePerNight: 300,
            images: ["url1", "url2"],
            maxOccupancy: 4,
            maxAdults: 2,
            maxChildren: 2,
            roomSizeSquare: 50,
            totalRooms: 5,
            hotelId: hotelId,
          },
          {
            _id: roomId2,
            roomName: "Standard Room",
            description: "A cozy room.",
            pricePerNight: 150,
            images: ["url3"],
            maxOccupancy: 2,
            maxAdults: 2,
            maxChildren: 0,
            roomSizeSquare: 25,
            totalRooms: 3,
            hotelId: hotelId,
          },
        ],
      };

      (HotelModel.findById as Mock).mockReturnValue({
        populate: vi.fn().mockResolvedValue(mockHotel),
      });

      (fetchReservationsByRoomIdInDateRange as Mock)
        .mockResolvedValueOnce([{ _id: "res1" }, { _id: "res2" }]) // 2 reservations for room 1
        .mockResolvedValueOnce([]); // 0 reservations for room 2

      const res = await request(app).get(
        `/api/hotels/${hotelId}/availability?checkInDate=${checkInDate}&checkOutDate=${checkOutDate}`,
      );

      expect(res.status).toBe(200);
      expect(res.body.roomsWithAvailability).toEqual([
        {
          roomId: roomId1.toHexString(),
          isAvailable: true,
          availableCount: 3,
        },
        {
          roomId: roomId2.toHexString(),
          isAvailable: true,
          availableCount: 3,
        },
      ]);
    });
    it("should return 400 if required parameters are missing", async () => {
      const hotelId = new Types.ObjectId().toHexString();
      const res = await request(app).get(
        `/api/hotels/${hotelId}/availability?checkInDate=${checkInDate}`,
      ); // Missing checkOutDate

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: "Missing required parameters." });
    });
    it("should return 404 if hotel is not found", async () => {
      const hotelId = new Types.ObjectId().toHexString();
      (HotelModel.findById as Mock).mockReturnValue({
        populate: vi.fn().mockResolvedValue(null),
      });

      const res = await request(app).get(
        `/api/hotels/${hotelId}/availability?checkInDate=${checkInDate}&checkOutDate=${checkOutDate}`,
      );

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: "Hotel not found." });
    });

    it("should handle errors during availability check", async () => {
      const hotelId = new Types.ObjectId().toHexString();
      (HotelModel.findById as Mock).mockReturnValue({
        populate: vi.fn().mockRejectedValue(new Error("DB Error")),
      });

      const res = await request(app).get(
        `/api/hotels/${hotelId}/availability?checkInDate=${checkInDate}&checkOutDate=${checkOutDate}`,
      );

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ message: "Failed to fetch availability." });
    });
  });
});
