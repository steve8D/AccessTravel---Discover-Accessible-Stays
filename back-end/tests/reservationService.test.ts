import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ReservationModel } from "../src/models/reservation";
import * as reservationService from "../src/services/reservationService";
import { DateValidationError } from "../src/errors/ReservationValidationError";
import { Types } from "mongoose";

// Mock database connection
vi.mock("../utils/database", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));

describe("Reservation API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("fetchReservationsByHotelIdInDateRange", () => {
    it("should return reservations for a specific hotel within a date range", async () => {
      const hotelId = "hotel123";
      const startDate = "2025-08-01";
      const endDate = "2025-08-10";

      const mockReservations = [
        {
          _id: "res1",
          hotelId: hotelId,
          checkInDate: "2025-08-03",
          checkOutDate: "2025-08-07",
          // ... other reservation fields
        },
        {
          _id: "res2",
          hotelId: hotelId,
          checkInDate: "2025-07-28",
          checkOutDate: "2025-08-05",
          // ... other reservation fields
        },
        {
          _id: "res3",
          hotelId: hotelId,
          checkInDate: "2025-08-10",
          checkOutDate: "2025-08-11", // This one starts after the range, should not be included by the query logic
          // ... other reservation fields
        },
        {
          _id: "res4",
          hotelId: hotelId,
          checkInDate: "2025-07-29",
          checkOutDate: "2025-08-01", // This one ends before the range, should not be included by the query logic
          // ... other reservation fields
        },
      ];

      const mockFind = vi
        .spyOn(ReservationModel, "find")
        .mockResolvedValue([mockReservations[0], mockReservations[1]]);

      const result =
        await reservationService.fetchReservationsByHotelIdInDateRange(
          hotelId,
          startDate,
          endDate,
        );

      expect(result).toEqual([mockReservations[0], mockReservations[1]]);
      expect(mockFind).toHaveBeenCalledWith({
        hotelId,
        $or: [
          {
            checkInDate: { $gte: new Date(startDate), $lt: new Date(endDate) },
          },
          {
            checkOutDate: { $gt: new Date(startDate), $lte: new Date(endDate) },
          },
          {
            checkInDate: { $lte: new Date(startDate) },
            checkOutDate: { $gte: new Date(endDate) },
          },
        ],
      });
    });

    it("should throw DateValidationError if check-out date is not after check-in date", async () => {
      const hotelId = "hotel123";
      const startDate = "2025-08-10";
      const endDate = "2025-08-01"; // Invalid date range

      await expect(
        reservationService.fetchReservationsByHotelIdInDateRange(
          hotelId,
          startDate,
          endDate,
        ),
      ).rejects.toThrow(DateValidationError);
      await expect(
        reservationService.fetchReservationsByHotelIdInDateRange(
          hotelId,
          startDate,
          endDate,
        ),
      ).rejects.toThrow("Check-out date must be after check-in date");
    });
  });

  describe("fetchReservationsByRoomIdInDateRange", () => {
    it("should return reservations for a specific room within a date range", async () => {
      const roomId = new Types.ObjectId("60c72b2f9b1e8b001c8e4d3a");
      const startDate = "2025-09-01";
      const endDate = "2025-09-15";

      const mockReservations = [
        {
          _id: "res3",
          roomId: roomId,
          checkInDate: "2025-09-05",
          checkOutDate: "2025-09-12",
          // ... other reservation fields
        },
        {
          _id: "res4",
          roomId: roomId,
          checkInDate: "2025-08-28",
          checkOutDate: "2025-09-01", // This one ends before the range, should not be included by the query logic
          // ... other reservation fields
        },
        {
          _id: "res5",
          roomId: roomId,
          checkInDate: "2025-09-15",
          checkOutDate: "2025-09-20", // This one starts after the range, should not be included by the query logic
          // ... other reservation fields
        },
      ];

      // Mock find to return only the reservation that overlaps with the range

      const mockFind = vi
        .spyOn(ReservationModel, "find")
        .mockResolvedValue([mockReservations[0]]);

      const result =
        await reservationService.fetchReservationsByRoomIdInDateRange(
          roomId,
          startDate,
          endDate,
        );

      expect(result).toEqual([mockReservations[0]]);

      expect(mockFind).toHaveBeenCalledWith({
        roomId,
        $or: [
          {
            checkInDate: { $gte: startDate, $lt: endDate },
          },
          {
            checkOutDate: { $gt: startDate, $lte: endDate },
          },
          {
            checkInDate: { $lte: startDate },
            checkOutDate: { $gte: endDate },
          },
        ],
      });
    });

    it("should throw DateValidationError if check-out date is not after check-in date", async () => {
      const roomId = new Types.ObjectId("60c72b2f9b1e8b001c8e4d3a");
      const startDate = "2025-09-15";
      const endDate = "2025-09-01"; // Invalid date range

      await expect(
        reservationService.fetchReservationsByRoomIdInDateRange(
          roomId,
          startDate,
          endDate,
        ),
      ).rejects.toThrow(DateValidationError);
      await expect(
        reservationService.fetchReservationsByRoomIdInDateRange(
          roomId,
          startDate,
          endDate,
        ),
      ).rejects.toThrow("Check-out date must be after check-in date");
    });
  });
});
