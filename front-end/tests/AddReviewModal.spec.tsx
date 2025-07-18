import * as React from "react";
import { expect, test, describe, vi, beforeEach } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import AddReviewModal from "../src/AddReviewModal";
import type { Reservation } from "../src/types";
import { useAppDispatch, useAppSelector } from "../src/ReduxHooks.ts";

const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

describe("AddReviewModal component", () => {
  // Mock the Redux hooks
  vi.mock("../src/ReduxHooks.ts", () => ({
    useAppDispatch: vi.fn(),
    useAppSelector: vi.fn().mockImplementation((selector) => ({
      loggedIn: true,
      user: {
        id: "user123",
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
      },
    })),
  }));

  // Mock the Redux slices
  vi.mock("../src/slices/reviewSlice.ts", () => ({
    addReviewAndUpdateStatus: vi.fn((payload) => ({
      type: "reviews/addReviewAndUpdateStatus",
      payload,
    })),
  }));

  vi.mock("../src/slices/reservationSlice.ts", () => ({
    fetchReservations: vi.fn((payload) => ({
      type: "reservations/fetchReservations",
      payload,
    })),
  }));

  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks();

    // Reset mock implementation for useAppSelector
    vi.mocked(useAppSelector).mockImplementation((selector) => ({
      loggedIn: true,
      user: {
        id: "user123",
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
      },
    }));
  });

  const mockReservation: Reservation = {
    id: "res123",
    hotelId: "hotel1",
    hotelName: "Grand Hotel",
    roomId: "room1",
    roomName: "Deluxe",
    checkInDate: "2023-10-25",
    checkOutDate: "2023-10-28",
    totalPrice: 450,
    status: "checked_out",
    guestDetails: {
      primaryGuest: {
        firstName: "Jane",
        lastName: "Doe",
        email: "jane.doe@example.com",
        phone: "+1-604-555-0123",
      },
    },
    specialRequests: "Late check-in",
    accessibilityNeeds: [
      "bathroom.rollInShower",
      "bathroom.toiletGrabBars",
      "room.doorWidthOver32In",
    ],
  };

  test("renders modal components correctly when open", async () => {
    vi.setConfig({ testTimeout: 60000 });
    const onClose = vi.fn();

    render(
      <AddReviewModal
        open={true}
        onClose={onClose}
        reservation={mockReservation}
      />,
    );

    const heading = await page.getByRole("heading", {
      name: "Add Your Review",
    });
    await expect(heading).toBeVisible();

    await expect
      .element(page.getByLabelText("Add your review..."))
      .toBeVisible();

    await expect
      .element(page.getByRole("button", { name: "Upload Photo" }))
      .toBeVisible();

    const headingTwo = await page.getByRole("heading", {
      name: "Accessibility Features",
      exact: true,
    });
    await expect(headingTwo).toBeVisible();

    await expect
      .element(
        page.getByText(
          "Please indicate which accessibility features were present at your reservation.",
        ),
      )
      .toBeVisible();

    await expect
      .element(page.getByText("Accessibility Features Requested by You"))
      .toBeVisible();

    await expect
      .element(
        page.getByText(
          "Additional Accessibility Features Present at the Hotel",
        ),
      )
      .toBeVisible();

    await expect.element(page.getByText("Cancel")).toBeVisible();

    const submitButton = page.getByText("Submit");
    await expect.element(submitButton).toBeVisible();
    await expect.element(submitButton).toHaveAttribute("disabled");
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
    await userEvent.click(cancelButton);

    await expect(onClose).toHaveBeenCalledTimes(1);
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
    await expect.element(submitButton).toHaveAttribute("disabled");

    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");

    await expect.element(submitButton).not.toHaveAttribute("disabled");
  });

  test("toggles accessibility feature buttons correctly", async () => {
    render(
      <AddReviewModal
        open={true}
        onClose={() => {}}
        reservation={mockReservation}
      />,
    );

    // Find a specific accessibility feature button (Roll-in Shower)
    const rollInShowerButton = page.getByText("Roll-in Shower");
    await expect.element(rollInShowerButton).toBeVisible();
    await expect(rollInShowerButton).toHaveStyle("background-color: #E0E0E0");

    // Click the button to toggle to EXISTS state
    await userEvent.click(rollInShowerButton);
    await wait(300);
    await expect(rollInShowerButton).toHaveStyle("background-color: #2E7D32");

    // Click again to toggle to DOES_NOT_EXIST state
    await userEvent.click(rollInShowerButton);
    await wait(500);
    await expect(rollInShowerButton).toHaveStyle("background-color: #d32f2f");

    // Click again to toggle back to UNKNOWN state
    await userEvent.click(rollInShowerButton);
    await wait(1000);
    await expect(rollInShowerButton).toHaveStyle("background-color: #BDBDBD"); // this gray is slightly different because the button is in FOCUSED state
  });

  test("submits review with selected accessibility features", async () => {
    // Mock the dispatch function to capture the dispatched action
    const mockDispatch = vi.fn().mockResolvedValue({});
    vi.mocked(useAppDispatch).mockReturnValue(mockDispatch);

    render(
      <AddReviewModal
        open={true}
        onClose={() => {}}
        reservation={mockReservation}
      />,
    );

    // Select a rating
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");

    // Add review text
    const reviewTextField = page.getByLabelText("Add your review...");
    await userEvent.type(
      reviewTextField,
      "Great hotel with excellent accessibility features!",
    );

    // Toggle some accessibility features to EXISTS state
    const rollInShowerButton = page.getByText("Roll-in Shower");
    await userEvent.click(rollInShowerButton); // Toggle to EXISTS

    const toiletGrabBarsButton = page.getByText("Toilet Grab Bars");
    await userEvent.click(toiletGrabBarsButton); // Toggle to EXISTS

    // Submit the review
    const submitButton = page.getByRole("button", { name: "Submit" });
    await userEvent.click(submitButton);

    // Check that the dispatch function was called with the correct action
    await expect(mockDispatch).toHaveBeenCalledTimes(1);

    // The first argument to the dispatch function should be the addReviewAndUpdateStatus action
    // with the review object containing the selected accessibility features
    const dispatchedAction = mockDispatch.mock.calls[0][0];
    console.log(mockDispatch.mock.calls);
    await expect(dispatchedAction.type).toBe(
      "reviews/addReviewAndUpdateStatus",
    );

    // Check that the review object contains the selected accessibility features
    const reviewPayload = dispatchedAction.payload.review;

    await expect(reviewPayload.availableAccessibilityFeatures).toContain(
      "bathroom.rollInShower",
    );
    await expect(reviewPayload.availableAccessibilityFeatures).toContain(
      "bathroom.toiletGrabBars",
    );

    // Check that the review text is correct
    await expect(reviewPayload.reviewText).toBe(
      "Great hotel with excellent accessibility features!",
    );
  });

  test("submits review with uploaded image and alt text", async () => {
    // Mock the dispatch function to capture the dispatched action
    const mockDispatch = vi.fn().mockResolvedValue({});
    vi.mocked(useAppDispatch).mockReturnValue(mockDispatch);

    // Mock URL.createObjectURL
    const mockUrl = "blob:test-image-url";
    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn().mockReturnValue(mockUrl);

    render(
      <AddReviewModal
        open={true}
        onClose={() => {}}
        reservation={mockReservation}
      />,
    );

    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");

    const reviewTextField = page.getByLabelText("Add your review...");
    await userEvent.type(reviewTextField, "Great hotel with a nice view!");

    const mockFile = new File(["test image content"], "mocks.png", {
      type: "image/png",
    });

    const uploadButton = page.getByRole("button", { name: "Upload Photo" });
    const fileInput = uploadButton.locator('input[type="file"]');

    await expect.element(uploadButton).toBeInTheDocument();
    await userEvent.upload(fileInput, mockFile);

    const altTextField = page.getByLabelText("Image description");
    await expect.element(altTextField).toBeVisible();
    await userEvent.type(altTextField, "Beautiful view from hotel room");

    const submitButton = page.getByRole("button", { name: "Submit" });
    await userEvent.click(submitButton);

    // Check that the dispatch function was called
    await expect(mockDispatch).toHaveBeenCalled();

    // Check the review payload
    const dispatchedAction = mockDispatch.mock.calls[0][0];
    const reviewPayload = dispatchedAction.payload.review;

    // Verify image and alt text are included in the review
    await expect(reviewPayload.thumbnailSrc).toBe(mockUrl);
    await expect(reviewPayload.thumbnailAlt).toBe(
      "Beautiful view from hotel room",
    );

    // Restore original URL.createObjectURL
    URL.createObjectURL = originalCreateObjectURL;
  });
});
