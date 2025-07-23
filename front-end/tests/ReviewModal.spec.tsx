import { expect, test, describe, vi, beforeEach } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import ReviewModal from "../src/ReviewModal";
import type { Review } from "../src/types";
import { renderWithProviders } from "./utilities";

describe("ReviewModal component", () => {
  const mockReviews: Review[] = [
    {
      id: "review1",
      hotelId: "hotel1",
      roomId: "room1",
      firstName: "Jane",
      lastInitial: "D.",
      createdAt: "2023-10-27T10:00:00Z",
      rating: 4.5,
      reviewText: "This is a great place!",
      thumbnailSrc: "/public/hotel1.jpeg",
      thumbnailAlt: "Hotel exterior",
      availableAccessibilityFeatures: [
        "bathroom.rollInShower",
        "bathroom.toiletGrabBars",
        "room.doorWidthOver32In",
      ],
      unavailableAccessibilityFeatures: [
        "bathroom.heightAdjustableSink",
        "bathroom.bathtubGrabBars",
        "room.automaticDoors",
      ],
      userId: "",
    },
    {
      id: "review2",
      hotelId: "hotel2",
      roomId: "room2",
      firstName: "John",
      lastInitial: "S.",
      createdAt: "2023-10-28T11:00:00Z",
      rating: 5,
      reviewText: "Loved it!",
      thumbnailSrc: "/public/hotel2.jpeg",
      thumbnailAlt: "Hotel interior",
      availableAccessibilityFeatures: [
        "bathroom.showerSeat",
        "hotel.stepFreeEntrance",
        "bathroom.toiletGrabBars",
      ],
      unavailableAccessibilityFeatures: [],
      userId: "",
    },
  ];

  const mockOnClose = vi.fn();

  beforeEach(() => {
    // Clear mocks before each test
    mockOnClose.mockClear();
  });

  test("does not render when isOpen is false", async () => {
    renderWithProviders(
      <ReviewModal
        isOpen={false}
        onClose={mockOnClose}
        reviews={mockReviews}
      />,
    );

    // Check that the modal element is not in the document
    await expect
      .element(page.getByTestId("review-modal"))
      .not.toBeInTheDocument();
    // Check that the mock review cards are not rendered
    await expect.element(page.getByText("Jane D.")).not.toBeInTheDocument();
  });

  test("renders when isOpen is true", async () => {
    renderWithProviders(
      <ReviewModal isOpen={true} onClose={mockOnClose} reviews={mockReviews} />,
    );

    //Check that the modal element is in the document and visible
    await expect.element(page.getByTestId("review-modal")).toBeVisible();
    await expect.element(page.getByText("Reviews")).toBeVisible();
    // Check that the mock review cards are rendered and visible
    await expect.element(page.getByText("Jane D.")).toBeVisible();
    await expect.element(page.getByText("John S.")).toBeVisible();
  });

  test("renders the correct title and close button", async () => {
    renderWithProviders(
      <ReviewModal isOpen={true} onClose={mockOnClose} reviews={mockReviews} />,
    );

    await expect
      .element(page.getByRole("heading", { name: "Reviews" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Close" }))
      .toBeVisible();
  });

  test("calls onClose when the close button is clicked", async () => {
    renderWithProviders(
      <ReviewModal isOpen={true} onClose={mockOnClose} reviews={mockReviews} />,
    );

    const closeButton = page.getByRole("button", { name: "Close" });
    await userEvent.click(closeButton);

    await expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test("calls onClose when moving away from modal", async () => {
    renderWithProviders(
      <ReviewModal isOpen={true} onClose={mockOnClose} reviews={mockReviews} />,
    );
    // Simulate moving focus away from the modal
    await userEvent.keyboard("{Escape}");
    await expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(
      <ReviewModal isOpen={true} onClose={mockOnClose} reviews={mockReviews} />,
    );
    await a11y.isAccessible(container);
  });
});
