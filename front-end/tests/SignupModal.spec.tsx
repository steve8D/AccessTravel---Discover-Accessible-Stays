import React from "react";
import { expect, test, describe, vi, beforeEach } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import { renderWithProviders } from "./utilities";
import { BrowserRouter } from "react-router";
import SignupModal from "../src/components/SignupModal";

describe("SignupModal component", () => {
  const mockOnClose = vi.fn();
  const mockOnSwitchToLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders the signup form with all fields", async () => {
    renderWithProviders(
      <BrowserRouter>
        <SignupModal
          open={true}
          onClose={mockOnClose}
          onSwitchToLogin={mockOnSwitchToLogin}
        />
      </BrowserRouter>,
    );

    await expect(
      page.getByRole("heading", { name: "Create Account" }),
    ).toBeVisible();
    await expect(page.getByLabelText("First Name")).toBeVisible();
    await expect(page.getByLabelText("Last Name")).toBeVisible();
    await expect(page.getByLabelText("Email")).toBeVisible();
    await expect(page.getByLabelText("Phone")).toBeVisible();

    const passwordInput = page.getByTestId("password");
    const confirmPasswordInput = page.getByTestId("confirm-password");
    await expect(passwordInput).toBeVisible();
    await expect(confirmPasswordInput).toBeVisible();

    await expect(page.getByRole("button", { name: "Sign Up" })).toBeVisible();
  });

  test("displays validation errors for required fields", async () => {
    renderWithProviders(
      <BrowserRouter>
        <SignupModal
          open={true}
          onClose={mockOnClose}
          onSwitchToLogin={mockOnSwitchToLogin}
        />
      </BrowserRouter>,
    );

    const firstNameInput = page.getByLabelText("First Name");
    const lastNameInput = page.getByLabelText("Last Name");
    const emailInput = page.getByLabelText("Email");
    const phoneInput = page.getByLabelText("Phone");
    const passwordInput = page.getByTestId("password");
    const confirmPasswordInput = page.getByTestId("confirm-password");

    const offInput = page.getByRole("heading", { name: "Create Account" });

    await userEvent.click(firstNameInput);
    await userEvent.click(lastNameInput);
    await userEvent.click(emailInput);
    await userEvent.click(phoneInput);
    await userEvent.click(passwordInput);
    await userEvent.click(confirmPasswordInput);
    await userEvent.click(offInput);

    await expect(page.getByText("First name is required")).toBeVisible();
    await expect(page.getByText("Last name is required")).toBeVisible();
    await expect(page.getByText("Email is required")).toBeVisible();
    await expect(page.getByText("Phone number is required")).toBeVisible();
    await expect(page.getByText("Please enter password")).toBeVisible();
    await expect(page.getByText("Please confirm your password")).toBeVisible();
  });

  test("displays validation errors for invalid email and password", async () => {
    renderWithProviders(
      <BrowserRouter>
        <SignupModal
          open={true}
          onClose={mockOnClose}
          onSwitchToLogin={mockOnSwitchToLogin}
        />
      </BrowserRouter>,
    );

    const emailInput = page.getByLabelText("Email");
    const passwordInput = page.getByTestId("password");
    const confirmPasswordInput = page.getByTestId("confirm-password");
    const offInput = page.getByRole("heading", { name: "Create Account" });

    await userEvent.type(emailInput, "bademail");
    await userEvent.click(offInput);
    await expect(page.getByText("Enter a valid email")).toBeVisible();

    await userEvent.type(passwordInput, "123");
    await userEvent.click(offInput);
    await expect(
      page.getByText("Password must be at least 8 characters"),
    ).toBeVisible();

    await userEvent.clear(passwordInput);
    await userEvent.type(passwordInput, "validpassword");
    await userEvent.type(confirmPasswordInput, "differentpassword");
    await userEvent.click(offInput);
    await expect(page.getByText("Passwords must match")).toBeVisible();
  });

  test("calls onSwitchToLogin when the login link is clicked", async () => {
    renderWithProviders(
      <BrowserRouter>
        <SignupModal
          open={true}
          onClose={mockOnClose}
          onSwitchToLogin={mockOnSwitchToLogin}
        />
      </BrowserRouter>,
    );

    const switchToLoginLink = page.getByRole("button", { name: "Log In" });
    await userEvent.click(switchToLoginLink);

    expect(mockOnSwitchToLogin).toHaveBeenCalledTimes(1);
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  test("button is disabled when form is not dirty", async () => {
    renderWithProviders(
      <BrowserRouter>
        <SignupModal
          open={true}
          onClose={mockOnClose}
          onSwitchToLogin={mockOnSwitchToLogin}
        />
      </BrowserRouter>,
    );
    const submitButton = page.getByRole("button", { name: "Sign Up" });
    await expect.element(submitButton).toBeDisabled();
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(
      <BrowserRouter>
        <SignupModal
          open={true}
          onClose={mockOnClose}
          onSwitchToLogin={mockOnSwitchToLogin}
        />
      </BrowserRouter>,
    );

    await a11y.isAccessible(container);
  });
});
