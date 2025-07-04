import React from "react";
import { expect, test, describe } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import ManageAccount from "../src/ManageAccount";
import { renderWithProviders } from "./utilities";

describe("ManageAccount component", () => {
  test("renders the manage account form with all fields", async () => {
    renderWithProviders(<ManageAccount />);

    // Check for section titles
    await expect
      .element(page.getByRole("heading", { name: "Manage Account" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "Personal Information" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: "Change Password" }))
      .toBeVisible();

    // Check for key form fields
    await expect.element(page.getByLabelText("First Name")).toBeVisible();
    await expect.element(page.getByLabelText("Last Name")).toBeVisible();
    await expect.element(page.getByLabelText("Phone Number")).toBeVisible();
    await expect.element(page.getByLabelText("Current Password")).toBeVisible();
    await expect.element(page.getByLabelText(/^New Password$/)).toBeVisible();
    await expect
      .element(page.getByLabelText("Confirm New Password"))
      .toBeVisible();

    // Check for the submit button
    await expect
      .element(page.getByRole("button", { name: "Save Changes" }))
      .toBeVisible();
  });

  test("formats phone number input", async () => {
    renderWithProviders(<ManageAccount />);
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

  test("displays validation errors on blur for required fields", async () => {
    renderWithProviders(<ManageAccount />);

    // Blur personal info fields without typing
    await userEvent.tab(); // firstName
    await userEvent.tab(); // lastName
    await userEvent.tab(); // phone
    await userEvent.tab(); // currentPassword (skip password fields for this test)
    await userEvent.tab(); // newPassword
    await userEvent.tab(); // confirmPassword
    await userEvent.tab(); // submit button

    // Check for required field errors
    await expect
      .element(page.getByText("First name is required"))
      .toBeDefined();
    await expect.element(page.getByText("Last name is required")).toBeDefined();
    await expect
      .element(page.getByText("Phone number is required"))
      .toBeDefined();
  });

  test("displays validation errors for invalid phone format", async () => {
    renderWithProviders(<ManageAccount />);

    const phoneInput = page.getByLabelText("Phone Number");

    // Type invalid data and blur
    await userEvent.type(phoneInput, "123"); // Less than 10 digits
    await userEvent.tab();
    await expect
      .element(page.getByText("Phone number must be 10 digits"))
      .toBeDefined();
  });

  test("displays validation errors for password fields", async () => {
    renderWithProviders(<ManageAccount />);

    const currentPasswordInput = page.getByLabelText("Current Password");
    const newPasswordInput = page.getByLabelText(/^New Password$/);
    const confirmPasswordInput = page.getByLabelText("Confirm New Password");

    // Enter new password but not current password
    await userEvent.click(currentPasswordInput); // Blur current password
    await userEvent.type(newPasswordInput, "newpassword123");

    await expect
      .element(page.getByText("Current password is required to set a new one"))
      .toBeDefined();

    // Enter new password and current password, but passwords don't match
    await userEvent.type(currentPasswordInput, "currentpassword123");
    await userEvent.type(newPasswordInput, "newpassword123");
    await userEvent.type(confirmPasswordInput, "differentpassword");
    await userEvent.tab(); // Blur confirm password

    await expect.element(page.getByText("Passwords must match")).toBeDefined();
  });

  test("submits the form with valid personal info (no password change) and shows success message", async () => {
    renderWithProviders(<ManageAccount />);

    // Fill out personal info fields
    await userEvent.type(page.getByLabelText("First Name"), "Test");
    await userEvent.type(page.getByLabelText("Last Name"), "User");
    await userEvent.type(page.getByLabelText("Phone Number"), "1234567890");

    const submitButton = page.getByRole("button", { name: "Save Changes" });

    // Ensure button is enabled (only personal info changed)
    await expect.element(submitButton).toBeEnabled();

    // Click the submit button
    await userEvent.click(submitButton);

    // Assert that success snackbar is shown
    await expect
      .element(page.getByText("Account details saved successfully!"))
      .toBeDefined();

    // Assert that password fields are reset
    await expect
      .element(page.getByLabelText("Current Password"))
      .toHaveValue("");
    await expect.element(page.getByLabelText(/^New Password$/)).toHaveValue("");
    await expect
      .element(page.getByLabelText("Confirm New Password"))
      .toHaveValue("");
  });

  test("submits the form with valid personal info and password change and shows success message", async () => {
    renderWithProviders(<ManageAccount />);

    // Fill out all fields
    await userEvent.type(page.getByLabelText("First Name"), "Test");
    await userEvent.type(page.getByLabelText("Last Name"), "User");
    await userEvent.type(page.getByLabelText("Phone Number"), "1234567890");
    await userEvent.type(
      page.getByLabelText("Current Password"),
      "oldpassword123",
    );
    await userEvent.type(
      page.getByLabelText(/^New Password$/),
      "newpassword123",
    );
    await userEvent.type(
      page.getByLabelText("Confirm New Password"),
      "newpassword123",
    );

    const submitButton = page.getByRole("button", { name: "Save Changes" });

    // Ensure button is enabled
    await expect.element(submitButton).toBeEnabled();

    // Click the submit button
    await userEvent.click(submitButton);

    // Assert that success snackbar is shown
    await expect
      .element(page.getByText("Account details saved successfully!"))
      .toBeDefined();

    // Assert that password fields are reset
    await expect
      .element(page.getByLabelText("Current Password"))
      .toHaveValue("");
    await expect.element(page.getByLabelText(/^New Password$/)).toHaveValue("");
    await expect
      .element(page.getByLabelText("Confirm New Password"))
      .toHaveValue("");
  });

  test("button is disabled when form is not dirty", async () => {
    renderWithProviders(<ManageAccount />);
    const submitButton = page.getByRole("button", { name: "Save Changes" });
    await expect.element(submitButton).toBeDisabled();
  });

  test("button is disabled when form is invalid", async () => {
    renderWithProviders(<ManageAccount />);

    // Make form dirty but invalid (e.g., invalid phone)
    await userEvent.type(page.getByLabelText("First Name"), "Test");
    await userEvent.type(page.getByLabelText("Last Name"), "User");
    await userEvent.type(page.getByLabelText("Phone Number"), "123"); // Invalid phone

    const submitButton = page.getByRole("button", { name: "Save Changes" });

    // Ensure button is disabled
    await expect.element(submitButton).toBeDisabled();
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(<ManageAccount />);

    // Check accessibility of the rendered component
    await a11y.isAccessible(container);
  });
});
