import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import mongoose, { Types } from "mongoose";
import {
  type Reservation,
  ReservationModel,
  type ReservationStatus,
} from "../src/models/reservation";
import * as reservationService from "../src/services/reservationService";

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

  describe("fetchAllReservations", () => {
    it("should return all reservations with pagination", async () => {
      // Mock data
      const mockReservations = [
        {
          _id: "123456789012345678901234",
          hotelId: "hotel123",
          hotelName: "Grand Hotel",
          roomId: "room123",
          roomName: "Deluxe Suite",
          checkInDate: "2025-08-01",
          checkOutDate: "2025-08-05",
          totalPrice: 1200,
          status: "confirmed" as ReservationStatus,
          guestDetails: {
            primaryGuest: {
              firstName: "John",
              lastName: "Doe",
              email: "john.doe@example.com",
              phone: "555-123-4567",
            },
          },
          specialRequests: "",
          accessibilityNeeds: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: "223456789012345678901234",
          hotelId: "hotel456",
          hotelName: "Beach Resort",
          roomId: "room456",
          roomName: "Ocean View Suite",
          checkInDate: "2025-09-10",
          checkOutDate: "2025-09-15",
          totalPrice: 1800,
          status: "confirmed" as ReservationStatus,
          guestDetails: {
            primaryGuest: {
              firstName: "Jane",
              lastName: "Smith",
              email: "jane.smith@example.com",
              phone: "555-987-6543",
            },
          },
          specialRequests: "Late check-in",
          accessibilityNeeds: ["wheelchair"],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const mockPagination = {
        currentPage: 1,
        limit: 10,
        totalItems: 2,
        totalPages: 1,
      };

      // Mock the find, countDocuments, skip, limit, and lean methods
      vi.spyOn(ReservationModel, "find").mockReturnValue({
        skip: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue(mockReservations),
          }),
        }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);

      vi.spyOn(ReservationModel, "countDocuments").mockResolvedValue(
        mockPagination.totalItems,
      );

      // Call the service function
      const result = await reservationService.fetchAllReservations(1, 10);

      // Assertions
      expect(result.reservations).toEqual(mockReservations);
      expect(result.pagination).toEqual(mockPagination);
      expect(ReservationModel.find).toHaveBeenCalledWith({});
      expect(ReservationModel.countDocuments).toHaveBeenCalledWith({});
    });

    it("should normalize page and limit values", async () => {
      // Mock find and countDocuments methods
      vi.spyOn(ReservationModel, "find").mockReturnValue({
        skip: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([]),
          }),
        }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);

      vi.spyOn(ReservationModel, "countDocuments").mockResolvedValue(0);

      // Call with negative values
      await reservationService.fetchAllReservations(-1, -5);

      // Skip should be calculated with normalized values (page 1, limit 1)
      expect(ReservationModel.find().skip).toHaveBeenCalledWith(0);
      expect(ReservationModel.find().skip().limit).toHaveBeenCalledWith(1);
    });

    it("should cap the limit at 100", async () => {
      // Mock find and countDocuments methods
      vi.spyOn(ReservationModel, "find").mockReturnValue({
        skip: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([]),
          }),
        }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);

      vi.spyOn(ReservationModel, "countDocuments").mockResolvedValue(0);

      // Call with a limit exceeding 100
      await reservationService.fetchAllReservations(1, 200);

      // Limit should be capped at 100
      expect(ReservationModel.find().skip().limit).toHaveBeenCalledWith(100);
    });
  });

  describe("createNewReservation", () => {
    it("should create a new reservation successfully", async () => {
      // Mock reservation data
      const mockReservationData: Omit<Reservation, "id"> & {
        status?: ReservationStatus;
      } = {
        hotelId: "hotel123",
        hotelName: "Grand Hotel",
        roomName: "Deluxe Suite",
        checkInDate: "2025-08-01",
        checkOutDate: "2025-08-05",
        totalPrice: 1200,
        status: "confirmed",
        guestDetails: {
          primaryGuest: {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            phone: "555-123-4567",
          },
        },
        specialRequests: "Late check-in",
        accessibilityNeeds: ["wheelchair"],
        guests: 2,
        rooms: 1,
      };

      // Mock the created reservation
      const mockCreatedReservation = {
        ...mockReservationData,
        _id: new Types.ObjectId(),
        toObject: () => ({
          ...mockReservationData,
          _id: new Types.ObjectId(),
        }),
      };

      // Mock the save method
      vi.spyOn(mongoose.Model.prototype, "save").mockResolvedValue(
        mockCreatedReservation,
      );

      // Mock ReservationModel constructor
      const mockReservationModelConstructor = vi
        .fn()
        .mockImplementation(() => mockCreatedReservation);
      vi.spyOn(global, "ReservationModel").mockImplementation(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mockReservationModelConstructor as any,
      );

      // Call the service function
      const result =
        await reservationService.createNewReservation(mockReservationData);

      // Assertions
      expect(result).toEqual(mockCreatedReservation.toObject());
      expect(mockReservationModelConstructor).toHaveBeenCalledWith({
        ...mockReservationData,
        status: "confirmed",
        specialRequests: "Late check-in",
        accessibilityNeeds: ["wheelchair"],
      });
    });

    it("should set default values for optional fields", async () => {
      // Mock minimal reservation data without optional fields
      const mockMinimalReservationData: Omit<
        Reservation,
        "id" | "specialRequests" | "accessibilityNeeds" | "status"
      > = {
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
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any;

      // Mock the created reservation
      const mockCreatedReservation = {
        ...mockMinimalReservationData,
        status: "confirmed",
        specialRequests: "",
        accessibilityNeeds: [],
        _id: "123456789012345678901234",
        createdAt: new Date(),
        updatedAt: new Date(),
        toObject: () => ({
          ...mockMinimalReservationData,
          status: "confirmed",
          specialRequests: "",
          accessibilityNeeds: [],
          _id: "123456789012345678901234",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };

      // Mock the save method
      vi.spyOn(mongoose.Model.prototype, "save").mockResolvedValue(
        mockCreatedReservation,
      );

      // Mock ReservationModel constructor
      const mockReservationModelConstructor = vi
        .fn()
        .mockImplementation(() => mockCreatedReservation);
      vi.spyOn(global, "ReservationModel").mockImplementation(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mockReservationModelConstructor as any,
      );

      // Call the service function
      const result = await reservationService.createNewReservation(
        mockMinimalReservationData,
      );

      // Assertions
      expect(result.status).toBe("confirmed");
      expect(result.specialRequests).toBe("");
      expect(result.accessibilityNeeds).toEqual([]);
    });

    it("should throw validation error when business rules are violated", async () => {
      // Mock invalid reservation data (negative price)
      const mockInvalidReservationData: Omit<Reservation, "id"> & {
        status?: ReservationStatus;
      } = {
        hotelId: "hotel123",
        hotelName: "Grand Hotel",
        roomId: "room123",
        roomName: "Deluxe Suite",
        checkInDate: "2025-08-01",
        checkOutDate: "2025-08-05",
        totalPrice: -100, // Invalid negative price
        status: "confirmed",
        guestDetails: {
          primaryGuest: {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            phone: "555-123-4567",
          },
        },
        specialRequests: "",
        accessibilityNeeds: [],
      };

      // Call the service function and expect it to throw
      await expect(
        reservationService.createNewReservation(mockInvalidReservationData),
      ).rejects.toThrow("Total price must be greater than 0");
    });
  });
});
