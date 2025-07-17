import React from "react";
import { expect, test, describe, vi, beforeEach } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import LoginModal from "../src/components/LoginModal";
import { renderWithProviders } from "./utilities";
import { BrowserRouter } from "react-router";

describe("LoginModal component", () => {
  const mockOnClose = vi.fn();
  const mockOnSwitchToSignup = vi.fn();

  // Reset mocks before each test
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders the login form with all fields", async () => {
    renderWithProviders(
      <BrowserRouter>
        <LoginModal
          open={true}
          onClose={mockOnClose}
          onSwitchToSignup={mockOnSwitchToSignup}
        />
      </BrowserRouter>,
    );

    // Check for the main title
    await expect
      .element(page.getByRole("heading", { name: "Login" }))
      .toBeVisible();

    // Check for key form fields
    await expect.element(page.getByLabelText("Email")).toBeVisible();
    await expect.element(page.getByLabelText("Password")).toBeVisible();

    // Check for the submit button
    await expect
      .element(page.getByRole("button", { name: "Log In" }))
      .toBeVisible();
  });

  test("displays validation errors for required fields", async () => {
    renderWithProviders(
      <BrowserRouter>
        <LoginModal
          open={true}
          onClose={mockOnClose}
          onSwitchToSignup={mockOnSwitchToSignup}
        />
      </BrowserRouter>,
    );

    const emailInput = page.getByLabelText("Email");
    const passwordInput = page.getByLabelText("Password");
    const offInput = page.getByRole("heading", { name: "Login" });

    // Trigger blur on fields without entering data
    await userEvent.click(emailInput);
    await userEvent.click(passwordInput);
    await userEvent.click(offInput); // Click away to trigger blur

    // Assert that error messages are visible
    await expect.element(page.getByText("Please enter email")).toBeVisible();
    await expect.element(page.getByText("Please enter password")).toBeVisible();
  });

  test("displays validation errors for invalid email and password", async () => {
    renderWithProviders(
      <BrowserRouter>
        <LoginModal
          open={true}
          onClose={mockOnClose}
          onSwitchToSignup={mockOnSwitchToSignup}
        />
      </BrowserRouter>,
    );

    const emailInput = page.getByLabelText("Email");
    const passwordInput = page.getByLabelText("Password");
    const offInput = page.getByRole("heading", { name: "Login" });

    // Test invalid email
    await userEvent.type(emailInput, "bademail");
    await userEvent.click(offInput);
    await expect.element(page.getByText("Invalid email format")).toBeVisible();

    // Test short password
    await userEvent.type(passwordInput, "123");
    await userEvent.click(offInput);
    await expect.element(page.getByText("Password too short")).toBeVisible();
  });

  test("calls onSwitchToSignup when the signup link is clicked", async () => {
    renderWithProviders(
      <BrowserRouter>
        <LoginModal
          open={true}
          onClose={mockOnClose}
          onSwitchToSignup={mockOnSwitchToSignup}
        />
      </BrowserRouter>,
    );

    const switchToSignupLink = page.getByRole("button", { name: "Sign Up" });
    await userEvent.click(switchToSignupLink);

    expect(mockOnSwitchToSignup).toHaveBeenCalledTimes(1);
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  test("button is disabled when form is not dirty", async () => {
    renderWithProviders(
      <BrowserRouter>
        <LoginModal
          open={true}
          onClose={mockOnClose}
          onSwitchToSignup={mockOnSwitchToSignup}
        />
      </BrowserRouter>,
    );
    const submitButton = page.getByRole("button", { name: "Log In" });
    await expect.element(submitButton).toBeDisabled();
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(
      <BrowserRouter>
        <LoginModal
          open={true}
          onClose={mockOnClose}
          onSwitchToSignup={mockOnSwitchToSignup}
        />
      </BrowserRouter>,
    );

    // Check accessibility of the rendered component
    await a11y.isAccessible(container);
  });
});
