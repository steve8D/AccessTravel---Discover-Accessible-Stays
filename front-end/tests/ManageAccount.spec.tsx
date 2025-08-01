import React from "react";
import { expect, test, describe, vi } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import ManageAccount from "../src/ManageAccount";
import { renderWithProviders } from "./utilities";

// Define a preloaded state to mock the user data from Redux
const preloadedState = {
  user: {
    user: {
      _id: "test-user-id-123",
      uid: "test-uid-123",
      firstName: "John",
      lastName: "Doe",
      phone: "9876543210",
      email: "john.doe@example.com",
    },
    loggedIn: true,
  },
};

describe("ManageAccount component", () => {
  test("renders the manage account form pre-filled with user data", async () => {
    renderWithProviders(<ManageAccount />, { preloadedState });

    // Check for section titles
    await expect
      .element(page.getByRole("heading", { name: "Manage Account" }))
      .toBeVisible();

    // Check that form fields are pre-filled
    await expect.element(page.getByLabelText("First Name")).toHaveValue("John");
    await expect.element(page.getByLabelText("Last Name")).toHaveValue("Doe");
    await expect
      .element(page.getByLabelText("Phone Number"))
      .toHaveValue("(987) 654-3210");
  });

  test("formats phone number input and handles backspacing over formatting", async () => {
    renderWithProviders(<ManageAccount />, { preloadedState });
    const phoneInput = page.getByLabelText("Phone Number");

    // Clear the input and type a new number
    await userEvent.clear(phoneInput);
    await userEvent.type(phoneInput, "12345");
    await expect.element(phoneInput).toHaveValue("(123) 45");

    // Test backspacing over a formatting character
    await userEvent.keyboard("{Backspace}"); // Deletes '5'
    await expect.element(phoneInput).toHaveValue("(123) 4");
    await userEvent.keyboard("{Backspace}"); // Deletes '4'
    await expect.element(phoneInput).toHaveValue("123");
    await userEvent.keyboard("{Backspace}"); // Deletes '3' due to custom logic
    await expect.element(phoneInput).toHaveValue("12");
  });

  test("displays validation errors when required fields are cleared", async () => {
    renderWithProviders(<ManageAccount />, { preloadedState });

    // Clear required fields and then blur
    await userEvent.clear(page.getByLabelText("First Name"));
    await userEvent.clear(page.getByLabelText("Last Name"));
    await userEvent.clear(page.getByLabelText("Phone Number"));
    await userEvent.tab(); // Blur the last cleared field

    // Check for required field errors
    await expect
      .element(page.getByText("First name is required"))
      .toBeVisible();
    await expect.element(page.getByText("Last name is required")).toBeVisible();
    await expect
      .element(page.getByText("Phone number is required"))
      .toBeVisible();
  });

  test("displays validation errors for invalid phone format", async () => {
    renderWithProviders(<ManageAccount />, { preloadedState });
    const phoneInput = page.getByLabelText("Phone Number");

    // Type invalid data and blur
    await userEvent.clear(phoneInput);
    await userEvent.type(phoneInput, "123");
    await userEvent.tab();
    await expect
      .element(page.getByText("Phone number must be 10 digits"))
      .toBeVisible();
  });

  test("displays validation errors for password fields", async () => {
    vi.setConfig({ testTimeout: 30000 });

    renderWithProviders(<ManageAccount />, { preloadedState });

    const newPasswordInput = page.getByTestId("new-password");
    const confirmPasswordInput = page.getByTestId("confirm-password");

    // Enter new password but not current password
    await userEvent.type(newPasswordInput, "newpassword123");
    await userEvent.tab(); // Blur to trigger validation
    await expect
      .element(page.getByText("Current password is required to set a new one"))
      .toBeVisible();

    // Enter mismatched new passwords
    await userEvent.clear(newPasswordInput);
    await userEvent.type(newPasswordInput, "newpassword123");
    await userEvent.type(confirmPasswordInput, "differentpassword");
    await userEvent.tab(); // Blur to trigger validation
    await expect.element(page.getByText("Passwords must match")).toBeVisible();
  });

  test("button is disabled when form is not dirty", async () => {
    renderWithProviders(<ManageAccount />, { preloadedState });
    const submitButton = page.getByRole("button", { name: "Save Changes" });
    await expect.element(submitButton).toBeDisabled();
  });

  test("button is disabled when form is invalid", async () => {
    renderWithProviders(<ManageAccount />, { preloadedState });

    // Make form dirty but invalid (e.g., invalid phone)
    await userEvent.type(page.getByLabelText("First Name"), "Test");
    await userEvent.type(page.getByLabelText("Last Name"), "User");
    await userEvent.clear(page.getByLabelText("Phone Number"));
    await userEvent.type(page.getByLabelText("Phone Number"), "123"); // Invalid phone

    const submitButton = page.getByRole("button", { name: "Save Changes" });

    // Ensure button is disabled
    await expect.element(submitButton).toBeDisabled();
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(<ManageAccount />, {
      preloadedState,
    });
    await a11y.isAccessible(container);
  });
});
