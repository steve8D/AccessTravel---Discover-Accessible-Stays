import { describe, it, expect, vi, afterEach, Mock } from "vitest";
import request from "supertest";
import express from "express";
import fs from "fs";
import path from "path";
import reviewRoutes from "../src/router/reviewRouter";
import { Review, ReviewModel } from "../src/models/review";

// Mock the file upload service
vi.mock("../src/services/fileUploadService", () => ({
  uploadFileToGridFS: vi.fn().mockResolvedValue("mock-file-id-123"),
}));

// Create a mock saved review for testing
const mockSavedReview = {
  hotelId: "hotel123",
  roomId: "room123",
  userId: "user123",
  firstName: "John",
  lastInitial: "D",
  rating: 4,
  reviewText: "Great hotel!",
  thumbnailSrc: "image.jpg",
  thumbnailAlt: "Hotel room",
  availableAccessibilityFeatures: ["feature1"],
  unavailableAccessibilityFeatures: [],
  _id: "review123",
  save: vi.fn().mockResolvedValue(this),
};

// Create a serializable version of the mock for comparison (without the save function)
// This is used in the basic review creation test
const mockSavedReviewForComparison = {
  hotelId: "hotel123",
  roomId: "room123",
  userId: "user123",
  firstName: "John",
  lastInitial: "D",
  rating: 4,
  reviewText: "Great hotel!",
  thumbnailSrc: "image.jpg",
  thumbnailAlt: "Hotel room",
  availableAccessibilityFeatures: ["feature1"],
  unavailableAccessibilityFeatures: [],
  _id: "review123",
};

// Mock the review model
vi.mock("../src/models/review", () => {
  const MockReviewModel = vi.fn(() => mockSavedReview);
  MockReviewModel.find = vi.fn().mockReturnThis();
  MockReviewModel.lean = vi.fn();
  return { ReviewModel: MockReviewModel };
});

// Mock the database connection
vi.mock("../src/utils/database.ts", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

// Mock the reservation service
vi.mock("../src/services/reservationService", () => ({
  updateReservationStatusById: vi.fn().mockResolvedValue({
    _id: "reservation123",
    status: "reviewed",
  }),
}));

// Mock mongoose
vi.mock("mongoose", () => {
  const mockSession = {
    startTransaction: vi.fn(),
    commitTransaction: vi.fn().mockResolvedValue(true),
    abortTransaction: vi.fn().mockResolvedValue(true),
    endSession: vi.fn(),
  };

  return {
    startSession: vi.fn().mockResolvedValue(mockSession),
    default: {
      startSession: vi.fn().mockResolvedValue(mockSession),
    },
  };
});

const app = express();
app.use(express.json());
app.use("/api/reviews", reviewRoutes);

// Store test buffer at module level
let testImageBuffer: Buffer;

describe("Review routes", () => {
  afterEach(async () => {
    vi.clearAllMocks();
    // Clean up uploads directory
    const uploadDir = path.join(process.cwd(), "uploads");
    if (fs.existsSync(uploadDir)) {
      const files = fs.readdirSync(uploadDir);
      for (const file of files) {
        fs.unlinkSync(path.join(uploadDir, file));
      }
    }
  });

  it("GET /api/reviews/hotel/:hotelId returns reviews for a hotel", async () => {
    const mockReviews: Review[] = [
      {
        hotelId: "hotel123",
        roomId: "room123",
        userId: "user123",
        firstName: "John",
        lastInitial: "D",
        rating: 4,
        reviewText: "Great hotel!",
        thumbnailSrc: "image.jpg",
        thumbnailAlt: "Hotel room",
        availableAccessibilityFeatures: ["feature1"],
        unavailableAccessibilityFeatures: [],
      },
    ];

    (ReviewModel.find as Mock).mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockReviews),
    });

    const res = await request(app).get("/api/reviews/hotel/hotel123");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual(mockReviews);
    expect(ReviewModel.find).toHaveBeenCalledWith({ hotelId: "hotel123" });
  });

  it("GET /api/reviews/hotel/:hotelId returns empty array when no reviews found", async () => {
    (ReviewModel.find as Mock).mockReturnValue({
      lean: vi.fn().mockResolvedValue([]),
    });

    const res = await request(app).get("/api/reviews/hotel/nonexistent");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual([]);
  });

  it("POST /api/reviews/user/:userId creates a new review without image", async () => {
    const mockReview: Review = {
      hotelId: "hotel123",
      roomId: "room123",
      firstName: "John",
      lastInitial: "D",
      rating: 4,
      reviewText: "Great hotel!",
      thumbnailSrc: "image.jpg",
      thumbnailAlt: "Hotel room",
      availableAccessibilityFeatures: ["feature1"],
      unavailableAccessibilityFeatures: [],
      userId: "user123",
    };

    // Mock the save method to return the mockSavedReview
    mockSavedReview.save.mockResolvedValue(mockSavedReview);

    // Mock the reservation service
    vi.mock("../src/services/reservationService", () => ({
      updateReservationStatusById: vi.fn().mockResolvedValue({
        _id: "reservation123",
        status: "reviewed",
      }),
    }));

    const res = await request(app)
      .post("/api/reviews/user/user123")
      .send({
        ...mockReview,
        reservationId: "reservation123", // Add reservationId
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.review).toEqual(mockSavedReviewForComparison);
  });

  it("POST /api/reviews/user/:userId creates a new review with image upload", async () => {
    const mockReview: Review = {
      hotelId: "hotel123",
      roomId: "room123",
      firstName: "John",
      lastInitial: "D",
      rating: 4,
      reviewText: "Great hotel!",
      thumbnailSrc: "",
      thumbnailAlt: "Hotel room",
      availableAccessibilityFeatures: ["feature1"],
      unavailableAccessibilityFeatures: [],
      userId: "user123",
    };

    // Mock the save method to return the mockSavedReview
    mockSavedReview.save.mockResolvedValue({
      ...mockSavedReview,
      thumbnailSrc: "mock-file-id-123", // This should match the mock GridFS file ID
    });

    // Get the uploadFileToGridFS mock
    const uploadFileToGridFSMock = vi.mocked(
      await import("../src/services/fileUploadService"),
    ).uploadFileToGridFS;

    // Set up the mock to return a specific file ID
    uploadFileToGridFSMock.mockResolvedValue("mock-file-id-123");

    // Create a fake image buffer instead of using a real file
    const fakeImageBuffer = Buffer.from("fake-image-data");

    const res = await request(app)
      .post("/api/reviews/user/user123")
      .field("reviewData", JSON.stringify(mockReview))
      .field("reservationId", "reservation123") // Add reservationId
      .attach("image", fakeImageBuffer, "test-image.jpg");

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.review.thumbnailSrc).toBe("mock-file-id-123");
    expect(uploadFileToGridFSMock).toHaveBeenCalled();
  });

  it("POST /api/reviews/user/:userId creates a review even if image upload fails", async () => {
    const mockReview: Review = {
      hotelId: "hotel123",
      roomId: "room123",
      firstName: "John",
      lastInitial: "D",
      rating: 4,
      reviewText: "Great hotel!",
      thumbnailSrc: "",
      thumbnailAlt: "Hotel room",
      availableAccessibilityFeatures: ["feature1"],
      unavailableAccessibilityFeatures: [],
      userId: "user123",
    };

    // Mock the save method to return the mockSavedReview
    mockSavedReview.save.mockResolvedValue({
      ...mockSavedReview,
      thumbnailSrc: "", // No image since upload failed
    });

    // Get the uploadFileToGridFS mock
    const uploadFileToGridFSMock = vi.mocked(
      await import("../src/services/fileUploadService"),
    ).uploadFileToGridFS;

    // Set up the mock to throw an error
    uploadFileToGridFSMock.mockRejectedValue(new Error("Upload failed"));

    // Create a fake image buffer instead of using a real file
    testImageBuffer = Buffer.from("fake-image-data");

    const res = await request(app)
      .post("/api/reviews/user/user123")
      .field("reviewData", JSON.stringify(mockReview))
      .field("reservationId", "reservation123") // Add reservationId
      .attach("image", testImageBuffer, "test-image.jpg");

    // Review should still be created even if image upload fails
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(uploadFileToGridFSMock).toHaveBeenCalled();
  });

  it("POST /api/reviews/user/:userId returns 400 when userId mismatch", async () => {
    const mockReview: Review = {
      hotelId: "hotel123",
      roomId: "room123",
      userId: "differentUser", // Different from the URL parameter
      firstName: "John",
      lastInitial: "D",
      rating: 4,
      reviewText: "Great hotel!",
      thumbnailSrc: "image.jpg",
      thumbnailAlt: "Hotel room",
      availableAccessibilityFeatures: ["feature1"],
      unavailableAccessibilityFeatures: [],
    };

    const res = await request(app)
      .post("/api/reviews/user/user123")
      .send({
        ...mockReview,
        reservationId: "reservation123", // Add reservationId
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("User ID in review data does not match");
  });
});
