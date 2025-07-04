import React from "react";
import { expect, test, describe } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import CheckoutForm from "../src/Checkout";
import { renderWithProviders } from "./utilities";

// Define a sample preloaded state for the Redux store
const preloadedState = {
  // Include other slices if necessary, but at least the checkout slice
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
        "vision.brailleSignage",
      ],
    },
    loading: false,
  },
};

const emptyPreloadedState = {
  checkout: {
    checkoutData: {
      hotelId: "",
      hotelName: "",
      roomId: "",
      roomName: "",
      checkInDate: "",
      checkOutDate: "",
      totalPrice: 0,
      guests: 1,
      rooms: 1,
      accessibilityNeeds: [],
    },
    loading: false,
  },
};

describe("CheckoutForm component", () => {
  test("renders the checkout form with all sections and fields", async () => {
    // Render with sample checkout data to ensure review section is populated
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });

    // Check for section titles
    await expect
      .element(page.getByRole("heading", { name: "Checkout" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "Review Your Booking" }))
      .toBeVisible(); // Added check for the new section
    await expect
      .element(page.getByRole("heading", { name: "Guest Details" }))
      .toBeVisible(); // Corrected heading name
    await expect
      .element(page.getByRole("heading", { name: "Payment Information" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "Special Requests" }))
      .toBeVisible();

    // Check for key form fields
    await expect.element(page.getByLabelText("First Name")).toBeVisible();
    await expect.element(page.getByLabelText("Last Name")).toBeVisible();
    await expect.element(page.getByLabelText("Email")).toBeVisible();
    await expect.element(page.getByLabelText("Phone Number")).toBeVisible();
    await expect.element(page.getByLabelText("Cardholder Name")).toBeVisible();
    await expect.element(page.getByLabelText("Card Number")).toBeVisible();
    await expect
      .element(page.getByLabelText("Expiry Date (MM/YY)"))
      .toBeVisible();
    await expect.element(page.getByLabelText("CVV/CVC")).toBeVisible();
    await expect.element(page.getByLabelText("Country/Region")).toBeVisible();
    // Postal Code/ZIP label changes, check for one of them initially or based on default state
    await expect.element(page.getByLabelText("Postal Code")).toBeVisible(); // Assuming default country is CA or empty leading to "Postal Code"
    await expect.element(page.getByLabelText("Special Requests")).toBeVisible();

    // Check for the submit button
    await expect
      .element(page.getByRole("button", { name: "Place Booking" }))
      .toBeVisible();
  });

  test("displays booking details from Redux state", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });

    // Check if booking details are displayed correctly
    await expect.element(page.getByText("Hotel")).toBeVisible();
    await expect.element(page.getByText("Best Western")).toBeVisible();

    await expect.element(page.getByText(/^Room$/)).toBeVisible();
    await expect.element(page.getByText("Deluxe Suite")).toBeVisible();

    await expect.element(page.getByText("Check-in / Check-out")).toBeVisible();
    await expect
      .element(page.getByText("2023-10-26 - 2023-10-28"))
      .toBeVisible();

    await expect.element(page.getByText("Guests")).toBeVisible();
    await expect.element(page.getByText(/^2$/)).toBeVisible();

    await expect.element(page.getByText("Rooms")).toBeVisible();
    await expect.element(page.getByText(/^1$/)).toBeVisible();

    await expect.element(page.getByText("Total Price")).toBeVisible();
    await expect.element(page.getByText("$500.75")).toBeVisible();
  });

  test("displays accessibility needs grouped and formatted", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });

    await expect.element(page.getByText("Accessibility Needs")).toBeVisible();

    // Check for group headings (capitalized)
    await expect.element(page.getByText("Mobility")).toBeVisible();
    await expect.element(page.getByText("Hearing")).toBeVisible();
    await expect.element(page.getByText("Vision")).toBeVisible();

    // Check for individual accessibility feature chips (formatted)
    await expect.element(page.getByText("Wheelchair Accessible")).toBeVisible();
    await expect.element(page.getByText("Visual Fire Alarm")).toBeVisible();
    await expect.element(page.getByText("Braille Signage")).toBeVisible();
  });

  test("formats phone number input", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });
    const phoneInput = page.getByLabelText("Phone Number");

    await userEvent.type(phoneInput, "1234567890");
    await expect.element(phoneInput).toHaveValue("(123) 456-7890");

    // Test backspace
    await userEvent.clear(phoneInput);
    await userEvent.type(phoneInput, "1234567890");
    await userEvent.keyboard("{ArrowLeft}"); // Move cursor before last digit
    await userEvent.keyboard("{Delete}"); // Delete '0'
    await expect.element(phoneInput).toHaveValue("(123) 456-789");
  });

  test("formats card number input", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });
    const cardNumberInput = page.getByLabelText("Card Number");

    await userEvent.type(cardNumberInput, "1234567890123456");
    await expect.element(cardNumberInput).toHaveValue("1234 5678 9012 3456");

    // Test typing more than 16 digits
    await userEvent.type(cardNumberInput, "789");
    await expect.element(cardNumberInput).toHaveValue("1234 5678 9012 3456"); // Should not exceed 16 digits
  });

  test("formats expiry date input", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });
    const expiryDateInput = page.getByLabelText("Expiry Date (MM/YY)");

    await userEvent.type(expiryDateInput, "1125");
    await expect.element(expiryDateInput).toHaveValue("11/25");

    await userEvent.clear(expiryDateInput);
    // Test typing more than 4 digits
    await userEvent.type(expiryDateInput, "11257");
    await expect.element(expiryDateInput).toHaveValue("11/25"); // Should not exceed 4 digits

    // Test backspace
    await userEvent.clear(expiryDateInput);
    await userEvent.type(expiryDateInput, "1125");
    await userEvent.keyboard("{ArrowLeft}"); // Move cursor before '5'
    await userEvent.keyboard("{Delete}"); // Delete '5'
    await expect.element(expiryDateInput).toHaveValue("11/2");
  });

  test("changes postal code label based on country selection", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });
    const countrySelect = page.getByRole("combobox", {
      name: "Country/Region",
    });
    await expect.element(countrySelect).toBeVisible();
    await userEvent.click(countrySelect);

    // Select United States
    const usOption = page.getByRole("option", { name: "United States" });
    await expect.element(usOption).toBeVisible();
    await userEvent.click(usOption);
    await expect.element(page.getByLabelText("ZIP Code")).toBeDefined();
    await expect
      .element(page.getByLabelText("Postal Code"))
      .not.toBeInTheDocument(); // Ensure old label is gone

    // Select Canada
    await userEvent.click(countrySelect);
    const caOption = page.getByRole("option", { name: "Canada" });
    await userEvent.click(caOption);
    await expect.element(page.getByLabelText("Postal Code")).toBeDefined();
    await expect
      .element(page.getByLabelText("ZIP Code"))
      .not.toBeInTheDocument(); // Ensure old label is gone
  });

  test("displays validation errors on blur for required fields", async () => {
    // Render without preloaded state to test initial empty form validation
    renderWithProviders(<CheckoutForm />, emptyPreloadedState);

    // Start with the first form element
    await userEvent.click(page.getByLabelText("First Name"));
    await userEvent.tab();
    await expect
      .element(page.getByText("First name is required"))
      .toBeDefined();
    await userEvent.tab();
    await expect.element(page.getByText("Last name is required")).toBeDefined();
    await userEvent.tab();
    await expect.element(page.getByText("Email is required")).toBeDefined();
    await userEvent.tab();
    await expect
      .element(page.getByText("Phone number is required"))
      .toBeDefined();
    await userEvent.tab();
    await expect
      .element(page.getByText("Cardholder name is required"))
      .toBeDefined();
    await userEvent.tab();
    await expect
      .element(page.getByText("Card number is required"))
      .toBeDefined();
    await userEvent.tab();
    await expect
      .element(page.getByText("Expiry date is required"))
      .toBeDefined();
    await userEvent.tab();
    await expect.element(page.getByText("CVV is required")).toBeDefined();
    await userEvent.tab();
    await expect.element(page.getByText("Country is required")).toBeDefined();
    await userEvent.tab();
    await expect
      .element(page.getByText("Postal code / ZIP is required"))
      .toBeDefined();
  });

  test("displays validation errors for invalid formats", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });

    const emailInput = page.getByLabelText("Email");
    const phoneInput = page.getByLabelText("Phone Number");
    const cardNumberInput = page.getByLabelText("Card Number");
    const expiryDateInput = page.getByLabelText("Expiry Date (MM/YY)");
    const cvvInput = page.getByLabelText("CVV/CVC");

    // Type invalid data and blur
    await userEvent.type(emailInput, "invalid-email");
    await userEvent.tab();
    await expect.element(page.getByText("Enter a valid email")).toBeDefined();

    await userEvent.type(phoneInput, "123"); // Less than 10 digits
    await userEvent.tab();
    await expect
      .element(page.getByText("Phone number must be 10 digits"))
      .toBeDefined();

    await userEvent.type(cardNumberInput, "1234"); // Less than 16 digits
    await userEvent.tab();
    await expect
      .element(page.getByText("Card number must be 16 digits"))
      .toBeDefined();

    await userEvent.type(expiryDateInput, "13/25"); // Invalid month
    await userEvent.tab();
    await expect
      .element(page.getByText("Invalid expiry date format (MM/YY)"))
      .toBeDefined();

    await userEvent.type(cvvInput, "12"); // Less than 3 digits
    await userEvent.tab();
    await expect
      .element(page.getByText("CVV must be 3 or 4 digits"))
      .toBeDefined();
  });

  test("displays conditional postal code/ZIP validation errors", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });
    const countrySelect = page.getByRole("combobox", {
      name: "Country/Region",
    });
    await userEvent.click(countrySelect);
    // Select US and test ZIP validation

    const usOption = page.getByRole("option", { name: "United States" });
    await userEvent.click(usOption);
    const ZIPInput = page.getByLabelText("ZIP Code");
    await userEvent.type(ZIPInput, "abcde"); // Invalid format
    await userEvent.tab();
    await expect
      .element(page.getByText("Please enter a valid ZIP code (e.g., 12345)"))
      .toBeDefined();
    await userEvent.clear(ZIPInput);
    await userEvent.type(ZIPInput, "1234"); // Invalid length
    await userEvent.tab();
    await expect
      .element(page.getByText("Please enter a valid ZIP code (e.g., 12345)"))
      .toBeDefined();

    await userEvent.clear(ZIPInput);

    // Select CA and test Postal Code validation
    await userEvent.click(countrySelect);
    const caOption = page.getByRole("option", { name: "Canada" });
    await userEvent.click(caOption);
    const postalCodeInput = page.getByLabelText("Postal Code");
    await userEvent.type(postalCodeInput, "123456"); // Invalid format
    await userEvent.tab();
    await expect
      .element(
        page.getByText("Please enter a valid postal code (e.g., A1A 1A1)"),
      )
      .toBeDefined();
    await userEvent.clear(postalCodeInput);
    await userEvent.type(postalCodeInput, "A1A1A"); // Invalid length/format
    await userEvent.tab();
    await expect
      .element(
        page.getByText("Please enter a valid postal code (e.g., A1A 1A1)"),
      )
      .toBeDefined();
  });

  test("submits the form with valid data and shows success message", async () => {
    renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });

    // Fill out the form with valid data
    await userEvent.type(page.getByLabelText("First Name"), "Test");
    await userEvent.type(page.getByLabelText("Last Name"), "User");
    await userEvent.type(page.getByLabelText("Email"), "test@example.com");
    await userEvent.type(page.getByLabelText("Phone Number"), "1234567890");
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
    await userEvent.type(
      page.getByLabelText("Special Requests"),
      "Need extra pillows",
    );

    const submitButton = page.getByRole("button", { name: "Place Booking" });

    // Ensure button is enabled
    await expect.element(submitButton).toBeEnabled();

    // Click the submit button
    await userEvent.click(submitButton);

    // Assert that success snackbar is shown
    // Note: The actual dispatch is mocked by renderWithProviders,
    // so we check for the UI change that would happen on success.
    // The component sets reservationID and opens the snackbar on successful dispatch.
    await expect
      .element(page.getByText("Booking created successfully!"))
      .toBeDefined();

    // Assert that form is reset (check a few fields)
    await expect.element(page.getByLabelText("First Name")).toHaveValue("");
    await expect.element(page.getByLabelText("Email")).toHaveValue("");
    await expect.element(page.getByLabelText("Card Number")).toHaveValue("");
  });

  test("is accessible", async () => {
    // Render with sample checkout data for accessibility check
    const { container } = renderWithProviders(<CheckoutForm />, {
      preloadedState: preloadedState,
    });

    // Check accessibility of the rendered component
    await a11y.isAccessible(container);
  });
});
