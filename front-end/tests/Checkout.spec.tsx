import React from "react";
import { expect, test, describe, vi } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import CheckoutForm from "../src/Checkout";
import { renderWithProviders } from "./utilities";

// Mock react-router to prevent errors from useNavigate
vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return {
    ...actual,
    useNavigate: () => vi.fn(), // Mock navigate function
  };
});

// Define a complete sample preloaded state for the Redux store
const preloadedState = {
  checkout: {
    checkoutData: {
      hotelId: "hotel123",
      hotelName: "Best Western",
      roomId: "room456",
      roomName: "Deluxe Suite",
      checkInDate: "2023-10-26",
      checkOutDate: "2023-10-28",
      totalPrice: 500.75,
      guests: 2,
      rooms: 1,
      accessibilityNeeds: [
        "mobility.wheelchairAccessible",
        "hearing.visualFireAlarm",
      ],
    },
    loading: false,
  },
  user: {
    loggedIn: true,
    user: {
      _id: "user123",
      uid: "firebaseUid123",
      email: "test@example.com",
      phone: "1234567890",
      firstName: "Test",
      lastName: "User",
    },
  },
  ui: {
    isLoginModalOpen: false,
    isSignupModalOpen: false,
  },
};

describe("CheckoutForm component", () => {
  test("pre-fills guest details from user state", async () => {
    renderWithProviders(<CheckoutForm />, { preloadedState });

    await expect(page.getByLabelText("First Name")).toHaveValue("Test");
    await expect(page.getByLabelText("Last Name")).toHaveValue("User");
    await expect(page.getByLabelText("Email")).toHaveValue("test@example.com");
    await expect(page.getByLabelText("Phone Number")).toHaveValue(
      "(123) 456-7890",
    );
  });

  test("displays booking details from checkout state", async () => {
    renderWithProviders(<CheckoutForm />, { preloadedState });

    await expect.element(page.getByText("Best Western")).toBeVisible();
    await expect.element(page.getByText("Deluxe Suite")).toBeVisible();
    await expect
      .element(page.getByText("2023-10-26 - 2023-10-28"))
      .toBeVisible();
    await expect.element(page.getByText("$500.75")).toBeVisible();
  });

  test("displays validation errors for payment fields", async () => {
    renderWithProviders(<CheckoutForm />, { preloadedState });

    // Guest details are pre-filled, so we only need to test payment fields
    await userEvent.click(page.getByLabelText("Cardholder Name"));
    await userEvent.tab();
    await expect
      .element(page.getByText("Cardholder name is required"))
      .toBeVisible();

    await userEvent.tab();
    await expect
      .element(page.getByText("Card number is required"))
      .toBeVisible();

    await userEvent.tab();
    await expect
      .element(page.getByText("Expiry date is required"))
      .toBeVisible();

    await userEvent.tab();
    await expect.element(page.getByText("CVV is required")).toBeVisible();
  });

  test("submits the form with valid data", async () => {
    renderWithProviders(<CheckoutForm />, { preloadedState });

    // Guest details are already filled, just fill payment info
    await userEvent.type(page.getByLabelText("Cardholder Name"), "Test User");
    await userEvent.type(
      page.getByLabelText("Card Number"),
      "1111222233334444",
    );
    await userEvent.type(page.getByLabelText("Expiry Date (MM/YY)"), "1225");
    await userEvent.type(page.getByLabelText("CVV/CVC"), "123");
    await userEvent.click(
      page.getByRole("combobox", { name: "Country/Region" }),
    );
    await userEvent.click(page.getByRole("option", { name: "United States" }));
    await userEvent.type(page.getByLabelText("ZIP Code"), "90210");

    const submitButton = page.getByRole("button", { name: "Place Booking" });
    await expect.element(submitButton).toBeEnabled();
    await userEvent.click(submitButton);

    // The mock store doesn't handle the async thunk success, but we can check
    // that the form is reset and Place Booking is disabled
    await expect.element(page.getByLabelText("Cardholder Name"))
      .toBeEmptyDOMElement;
    await expect.element(submitButton).toBeDisabled();
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(<CheckoutForm />, {
      preloadedState,
    });
    await a11y.isAccessible(container);
  });
});
