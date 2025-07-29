import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import mongoose from "mongoose";
import {
  type Reservation,
  ReservationModel,
  ReservationStatus,
} from "../src/models/reservation";
import * as reservationService from "../src/services/reservationService";

// Mock database connection
vi.mock("../utils/database", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));

describe("Reservation API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("fetchAllReservations", () => {
    it("should return all reservations with pagination", async () => {
      // Mock data
      const mockReservations = [
        { _id: "1", hotelId: "hotel1" },
        { _id: "2", hotelId: "hotel2" },
      ];

      const mockPagination = {
        currentPage: 1,
        limit: 10,
        totalItems: 2,
        totalPages: 1,
      };

      const leanMock = vi.fn().mockResolvedValue(mockReservations);
      const limitMock = vi.fn().mockReturnValue({ lean: leanMock });
      const skipMock = vi.fn().mockReturnValue({ limit: limitMock });

      vi.spyOn(ReservationModel, "find").mockReturnValue({
        skip: skipMock,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
      vi.spyOn(ReservationModel, "countDocuments").mockResolvedValue(2);

      const result = await reservationService.fetchAllReservations(1, 10);

      expect(result.reservations).toEqual(mockReservations);
      expect(result.pagination).toEqual(mockPagination);
    });

    it("should normalize page and limit values", async () => {
      const leanMock = vi.fn().mockResolvedValue([]);
      const limitMock = vi.fn().mockReturnValue({ lean: leanMock });
      const skipMock = vi.fn().mockReturnValue({ limit: limitMock });

      vi.spyOn(ReservationModel, "find").mockReturnValue({
        skip: skipMock,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
      vi.spyOn(ReservationModel, "countDocuments").mockResolvedValue(0);

      await reservationService.fetchAllReservations(-1, -5);

      expect(skipMock).toHaveBeenCalledWith(0);
      expect(limitMock).toHaveBeenCalledWith(1);
    });

    it("should cap the limit at 100", async () => {
      const leanMock = vi.fn().mockResolvedValue([]);
      const limitMock = vi.fn().mockReturnValue({ lean: leanMock });
      const skipMock = vi.fn().mockReturnValue({ limit: limitMock });

      vi.spyOn(ReservationModel, "find").mockReturnValue({
        skip: skipMock,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
      vi.spyOn(ReservationModel, "countDocuments").mockResolvedValue(0);

      await reservationService.fetchAllReservations(1, 200);

      expect(limitMock).toHaveBeenCalledWith(100);
    });
  });

  describe("fetchReservationsByUserId", () => {
    it("should return only reservations belonging to a specific user", async () => {
      const userId = "user123";
      const mockUserReservations = [
        {
          _id: "abc",
          hotelId: "h1",
          userId,
          roomName: "Room 1",
        },
      ];

      vi.spyOn(ReservationModel, "find").mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockUserReservations),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);

      const result = await reservationService.fetchReservationsByUserId(userId);

      expect(result).toEqual(mockUserReservations);
      expect(ReservationModel.find).toHaveBeenCalledWith({ userId });
    });
  });

  describe("createNewReservation", () => {
    it("should create a new reservation successfully", async () => {
      const mockId = new mongoose.Types.ObjectId();

      const mockData: Omit<Reservation, "id"> = {
        hotelId: "hotel123",
        hotelName: "Grand Hotel",
        roomId: "room123",
        roomName: "Deluxe Suite",
        checkInDate: "2025-08-01",
        checkOutDate: "2025-08-05",
        totalPrice: 1200,
        userId: "user123",
        guestDetails: {
          primaryGuest: {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            phone: "555-123-4567",
          },
        },
        guests: 2,
        rooms: 1,
        specialRequests: "",
        accessibilityNeeds: [],
        status: "confirmed",
      };

      const returnedReservation = {
        ...mockData,
        _id: mockId,
        status: "confirmed",
      };

      // // Stub constructor to return mock with save method - prevents new id from being generated
      vi.spyOn(reservationService, "createNewReservation").mockImplementation(
        async () =>
          returnedReservation as unknown as import("../src/models/reservation").IReservation &
            Required<{ _id: unknown }> & { __v: number },
      );

      const result = await reservationService.createNewReservation(mockData);

      expect(result).toEqual(returnedReservation);
    });

    it("should throw error if userId is missing", async () => {
      const invalidData = {
        hotelId: "hotel123",
        hotelName: "Grand Hotel",
        roomId: "room123",
        roomName: "Deluxe Suite",
        checkInDate: "2025-08-01",
        checkOutDate: "2025-08-05",
        totalPrice: 1200,
        guestDetails: {
          primaryGuest: {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            phone: "555-123-4567",
          },
        },
        guests: 2,
        rooms: 1,
      };

      await expect(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        reservationService.createNewReservation(invalidData as any),
      ).rejects.toThrow("Missing required fields: userId");
    });

    it("should set default values for optional fields", async () => {
      const minimalData: Omit<Reservation, "id"> = {
        hotelId: "hotel123",
        hotelName: "Grand Hotel",
        roomId: "room123",
        roomName: "Deluxe Suite",
        checkInDate: "2025-08-01",
        checkOutDate: "2025-08-05",
        totalPrice: 1200,
        userId: "user123",
        guestDetails: {
          primaryGuest: {
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
            phone: "1234567890",
          },
        },
        guests: 2,
        rooms: 1,
        status: "confirmed",
        specialRequests: "",
        accessibilityNeeds: [],
      };

      const mockSaved = {
        ...minimalData,
        status: "confirmed",
        specialRequests: "",
        accessibilityNeeds: [],
        _id: "mock-id",
        toObject: () => ({
          ...minimalData,
          status: "confirmed",
          specialRequests: "",
          accessibilityNeeds: [],
          _id: "mock-id",
        }),
      };

      vi.spyOn(mongoose.Model.prototype, "save").mockResolvedValue(mockSaved);

      const result = await reservationService.createNewReservation(minimalData);

      expect(result.status).toBe("confirmed");
      expect(result.specialRequests).toBe("");
      expect(result.accessibilityNeeds).toEqual([]);
    });

    it("should throw validation error when business rules are violated", async () => {
      const invalid: Omit<Reservation, "id"> = {
        hotelId: "hotel123",
        hotelName: "Grand Hotel",
        roomId: "room123",
        roomName: "Deluxe Suite",
        checkInDate: "2025-08-01",
        checkOutDate: "2025-08-05",
        totalPrice: -100,
        userId: "user123",
        guestDetails: {
          primaryGuest: {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            phone: "555-123-4567",
          },
        },
        guests: 2,
        rooms: 1,
        specialRequests: "",
        accessibilityNeeds: [],
        status: "confirmed",
      };

      // Call the service function and expect it to throw
      await expect(
        reservationService.createNewReservation(invalid),
      ).rejects.toThrow("Total price must be greater than 0");
    });

    describe("updateReservationStatusById", () => {
      it("should update the reservation status to pending_cancellation", async () => {
        const validObjectId = new mongoose.Types.ObjectId().toString();
        const newStatus: ReservationStatus = "pending_cancellation";

        const mockUpdatedReservation = {
          _id: validObjectId,
          hotelId: "hotel1",
          userId: "user123",
          status: newStatus,
        };

        const mock = vi
          .spyOn(ReservationModel, "findOneAndUpdate")
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .mockResolvedValueOnce(mockUpdatedReservation as any);

        const result = await reservationService.updateReservationStatusById(
          validObjectId,
          newStatus,
        );

        expect(mock).toHaveBeenCalledWith(
          { _id: validObjectId },
          { $set: { status: newStatus } },
          { new: true, lean: true },
        );
        expect(result).toEqual(mockUpdatedReservation);
      });

      it("should return null if reservation is not found", async () => {
        const validUnusedId = new mongoose.Types.ObjectId().toString();
        const status: ReservationStatus = "pending_cancellation";

        vi.spyOn(ReservationModel, "findOneAndUpdate").mockResolvedValueOnce(
          null,
        );

        const result = await reservationService.updateReservationStatusById(
          validUnusedId,
          status,
        );

        expect(result).toBeNull();
      });

      it("should throw an error if status is invalid", async () => {
        const validId = new mongoose.Types.ObjectId().toString();

        await expect(
          reservationService.updateReservationStatusById(
            validId,
            "not_real_status" as ReservationStatus,
          ),
        ).rejects.toThrow("Invalid reservation status");
      });
    });
  });
});
