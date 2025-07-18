import { describe, it, expect, vi, afterEach, Mock } from "vitest";
import request from "supertest";
import express from "express";
import reviewRoutes from "../src/router/reviewRouter";
import { ReviewModel } from "../src/models/review";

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

const app = express();
app.use(express.json());
app.use("/api/reviews", reviewRoutes);

describe("Review routes", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/reviews/hotel/:hotelId returns reviews for a hotel", async () => {
    const mockReviews = [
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

  it("POST /api/reviews/user/:userId creates a new review", async () => {
    const mockReview = {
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
    };

    // Mock the save method to return the mockSavedReview
    mockSavedReview.save.mockResolvedValue(mockSavedReview);

    const res = await request(app)
      .post("/api/reviews/user/user123")
      .send(mockReview);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual(mockSavedReviewForComparison);
  });

  it("POST /api/reviews/user/:userId returns 400 when userId mismatch", async () => {
    const mockReview = {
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
      .send(mockReview);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("User ID in review data does not match");
  });
});
