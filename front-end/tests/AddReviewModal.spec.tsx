import React from "react";
import { expect, test, describe, vi } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import AddReviewModal from "../src/AddReviewModal.tsx";
import type { Reservation } from "../src/types";

describe("AddReviewModal component", () => {
  // Mock the Redux hooks
  vi.mock("../src/ReduxHooks.ts", () => ({
    useAppDispatch: () => vi.fn().mockImplementation(() => Promise.resolve()),
  }));

  // Mock the Redux slices
  vi.mock("../src/slices/reviewSlice.ts", () => ({
    addReviewAndUpdateStatus: vi.fn(),
  }));

  vi.mock("../src/slices/reservationSlice.ts", () => ({
    fetchReservations: vi.fn(),
  }));

  const mockReservation: Reservation = {
    id: "res123",
    hotelId: "hotel1",
    hotelName: "Grand Hotel",
    roomType: "Deluxe",
    checkInDate: "2023-10-25",
    checkOutDate: "2023-10-28",
    totalPrice: 450,
    status: "completed",
    guestDetails: {
      primaryGuest: {
        firstName: "Jane",
        lastName: "Doe",
        email: "jane.doe@example.com",
      },
      numberOfGuests: 2,
    },
    reviewStatus: "pending",
  };

  test("renders modal components correctly when open", async () => {
    const onClose = vi.fn();

    render(
      <AddReviewModal
        open={true}
        onClose={onClose}
        reservation={mockReservation}
      />,
    );

    // Check title
    const modalTitle = page.getByText("Add Your Review");
    expect(modalTitle).toBeDefined();

    // Check rating component exists
    const ratingElement = page.getByRole("img", { name: "0 Stars" });
    expect(ratingElement).toBeDefined();

    // Check text field
    const textField = page.getByLabelText("Add your review...");
    expect(textField).toBeDefined();

    // Check upload photo button
    const uploadButton = page.getByText("Upload Photo");
    expect(uploadButton).toBeDefined();

    // Check buttons
    const cancelButton = page.getByText("Cancel");
    expect(cancelButton).toBeDefined();

    const submitButton = page.getByText("Submit");
    expect(submitButton).toBeDefined();
    // Submit should be disabled initially because rating is 0
    expect(submitButton).toHaveAttribute("disabled");
  });

  test("is accessible", async () => {
    const { container } = render(
      <AddReviewModal
        open={true}
        onClose={() => {}}
        reservation={mockReservation}
      />,
    );

    // Check accessibility of the rendered component
    await a11y.isAccessible(container);
  });

  test("calls onClose when Cancel button is clicked", async () => {
    const onClose = vi.fn();

    render(
      <AddReviewModal
        open={true}
        onClose={onClose}
        reservation={mockReservation}
      />,
    );

    const cancelButton = page.getByText("Cancel");
    await cancelButton.click();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("enables Submit button when rating is selected", async () => {
    render(
      <AddReviewModal
        open={true}
        onClose={() => {}}
        reservation={mockReservation}
      />,
    );

    const submitButton = page.getByText("Submit");
    expect(submitButton).toHaveAttribute("disabled");

    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");

    expect(submitButton).not.toHaveAttribute("disabled");
  });
});
