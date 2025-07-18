import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { Request, Response } from "express";
import * as reservationService from "../src/services/reservationService";
import { ValidationError } from "../src/errors/ReservationValidationError";
import {
  getAllReservations,
  createReservation,
} from "../src/controller/reservationController";

describe("Reservation Controller", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let responseObject: any = {};

  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();

    // Setup response mock
    responseObject = {};
    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockImplementation((result) => {
        responseObject = result;
        return mockResponse as Response;
      }),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getAllReservations", () => {
    it("should return all reservations with status 200", async () => {
      // Setup mock request
      mockRequest = {
        query: { page: "1", limit: "10" },
      };

      // Mock data
      const mockReservations = [
        { _id: "123", hotelName: "Grand Hotel" },
        { _id: "456", hotelName: "Beach Resort" },
      ];

      const mockPagination = {
        currentPage: 1,
        limit: 10,
        totalItems: 2,
        totalPages: 1,
      };

      // Mock the service function
      vi.spyOn(reservationService, "fetchAllReservations").mockResolvedValue({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        reservations: mockReservations as any,
        pagination: mockPagination,
      });

      // Call controller function
      await getAllReservations(
        mockRequest as Request,
        mockResponse as Response,
      );

      // Assertions
      expect(reservationService.fetchAllReservations).toHaveBeenCalledWith(
        1,
        10,
      );
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(responseObject).toEqual({
        success: true,
        data: mockReservations,
        pagination: mockPagination,
      });
    });

    it("should use default pagination values when not provided", async () => {
      // Setup mock request with no query parameters
      mockRequest = { query: {} };

      // Mock service response
      vi.spyOn(reservationService, "fetchAllReservations").mockResolvedValue({
        reservations: [],
        pagination: {
          currentPage: 1,
          limit: 10,
          totalItems: 0,
          totalPages: 0,
        },
      });

      // Call controller function
      await getAllReservations(
        mockRequest as Request,
        mockResponse as Response,
      );

      // Assert default values were used
      expect(reservationService.fetchAllReservations).toHaveBeenCalledWith(
        1,
        10,
      );
    });

    it("should handle errors and return status 500", async () => {
      // Setup mock request
      mockRequest = { query: {} };

      // Mock service to throw an error
      vi.spyOn(reservationService, "fetchAllReservations").mockRejectedValue(
        new Error("Database connection failed"),
      );

      // Mock console.error to prevent test output noise
      vi.spyOn(console, "error").mockImplementation(() => {});

      // Call controller function
      await getAllReservations(
        mockRequest as Request,
        mockResponse as Response,
      );

      // Assertions
      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(responseObject).toEqual({
        success: false,
        message: "Failed to fetch reservations",
      });
    });
  });

  describe("createReservation", () => {
    it("should create a reservation successfully and return status 201", async () => {
      // Setup mock request with reservation data
      const mockReservationData = {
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
        specialRequests: "Late check-in",
        accessibilityNeeds: ["wheelchair"],
      };

      mockRequest = {
        body: mockReservationData,
      };

      // Mock created reservation
      const mockCreatedReservation = {
        ...mockReservationData,
        _id: "123456789012345678901234",
        status: "confirmed",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Mock service function
      vi.spyOn(reservationService, "createNewReservation").mockImplementation(
        async () =>
          mockCreatedReservation as unknown as import("../src/models/reservation").IReservation &
            Required<{ _id: unknown }> & { __v: number },
      );

      // Call controller function
      await createReservation(mockRequest as Request, mockResponse as Response);

      // Assertions
      expect(reservationService.createNewReservation).toHaveBeenCalledWith(
        mockReservationData,
      );
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(responseObject).toEqual({
        success: true,
        data: mockCreatedReservation,
      });
    });

    it("should handle validation errors and return appropriate status code", async () => {
      // Setup mock request
      const invalidReservationData = {
        hotelId: "hotel123",
        // Missing required fields
      };

      mockRequest = {
        body: invalidReservationData,
      };

      // Create validation error
      const validationError = new ValidationError(
        "Total price must be greater than 0",
        400,
        "BUSINESS_RULE_ERROR",
      );

      // Mock service to throw validation error
      vi.spyOn(reservationService, "createNewReservation").mockRejectedValue(
        validationError,
      );

      // Mock console.error to prevent test output noise
      vi.spyOn(console, "error").mockImplementation(() => {});

      // Call controller function
      await createReservation(mockRequest as Request, mockResponse as Response);

      // Assertions
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(responseObject).toEqual({
        success: false,
        message: "Total price must be greater than 0",
        errorType: "BUSINESS_RULE_ERROR",
      });
    });

    it("should handle unexpected errors and return status 500", async () => {
      // Setup mock request
      mockRequest = {
        body: {},
      };

      // Mock service to throw an unexpected error
      vi.spyOn(reservationService, "createNewReservation").mockRejectedValue(
        new Error("Unexpected error"),
      );

      // Mock console.error to prevent test output noise
      vi.spyOn(console, "error").mockImplementation(() => {});

      // Call controller function
      await createReservation(mockRequest as Request, mockResponse as Response);

      // Assertions
      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(responseObject).toEqual({
        success: false,
        message: "Failed to create reservation",
      });
    });
  });
});
