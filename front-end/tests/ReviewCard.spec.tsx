import { expect, test, describe } from "vitest";
import { page } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import ReviewCard from "../src/ReviewCard";
import type { Review } from "../src/types";
import type { Room } from "../src/types/room";
import { renderWithProviders } from "./utilities";

describe("ReviewCard component", () => {
  const mockRooms: Room[] = [
    {
      _id: "room123",
      roomName: "Deluxe Suite",
      description: "A spacious suite with a view",
      pricePerNight: 199.99,
      accessibilityFeatures: [
        { key: "bathroom.rollInShower", label: "Roll-in Shower" },
        { key: "bathroom.toiletGrabBars", label: "Toilet Grab Bars" },
      ],
      images: [
        {
          url: "/public/room1.jpeg",
          imageDescription: "Room interior",
          mainPhoto: true,
        },
      ],
    },
    {
      _id: "room456",
      roomName: "Standard Room",
      description: "Comfortable standard room",
      pricePerNight: 99.99,
      accessibilityFeatures: [],
      images: [],
    },
  ];

  const mockReview: Review = {
    id: "review1",
    hotelId: "hotel1",
    firstName: "Jane",
    lastInitial: "D.",
    createdAt: "2023-10-27T10:00:00Z",
    rating: 4.5,
    reviewText: "This is a great place! Highly recommend.",
    thumbnailSrc: "/public/hotel1.jpeg",
    thumbnailAlt: "Hotel exterior",
    roomId: "room123",
    userId: "user123",
    availableAccessibilityFeatures: [
      "bathroom.rollInShower",
      "bathroom.toiletGrabBars",
      "room.doorWidthOver32In",
    ],
    unavailableAccessibilityFeatures: ["room.smoothFlooring", "hotel.poolLift"],
  };

  test("renders review details correctly", async () => {
    renderWithProviders(<ReviewCard review={mockReview} rooms={mockRooms} />);

    // Check user name
    const userName = page.getByText(
      `${mockReview.firstName} ${mockReview.lastInitial}`,
    );
    expect(userName).toBeDefined();

    // Check formatted date
    const formattedDate = new Date(mockReview.createdAt).toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      },
    );
    const dateElement = page.getByText(formattedDate);
    expect(dateElement).toBeDefined();

    // Check review text
    const reviewTextElement = page.getByText(mockReview.reviewText);
    expect(reviewTextElement).toBeDefined();

    // Check thumbnail image
    const thumbnailImage = page.getByRole("img", {
      name: mockReview.thumbnailAlt,
    });
    expect(thumbnailImage).toBeDefined();
    expect(thumbnailImage).toHaveAttribute("src", mockReview.thumbnailSrc);

    // Check rating (MUI Rating uses img role with aria-label)
    const ratingElement = page.getByRole("img", {
      name: `${mockReview.rating} Stars`,
    });
    expect(ratingElement).toBeDefined();

    // Check room name is displayed correctly
    const matchingRoom = mockRooms.find(
      (room) => room._id === mockReview.roomId,
    );
    if (matchingRoom) {
      const roomElement = page.getByText(`Room: ${matchingRoom.roomName}`);
      expect(roomElement).toBeDefined();
    } else if (mockReview.roomId) {
      const roomElement = page.getByText("Room: Unknown");
      expect(roomElement).toBeDefined();
    }

    // Check available accessibility features
    mockReview.availableAccessibilityFeatures.forEach((feature) => {
      const featureElement = page.getByText(feature);
      expect(featureElement).toBeDefined();
    });

    // Check unavailable accessibility features
    mockReview.unavailableAccessibilityFeatures.forEach((feature) => {
      const featureElement = page.getByText(feature);
      expect(featureElement).toBeDefined();
    });
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(
      <ReviewCard review={mockReview} rooms={mockRooms} />,
    );

    // Check accessibility of the rendered component
    await a11y.isAccessible(container);
  });
});
