import React from "react";
import { expect, test, describe } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import Login from "../src/Login";
import { renderWithProviders } from "./utilities";
import { BrowserRouter } from "react-router";

describe("ManageAccount component", () => {
  test("renders the manage account form with all fields", async () => {
    renderWithProviders(
      <BrowserRouter>
        <Login />
      </BrowserRouter>,
    );

    // Check for section titles
    await expect
      .element(page.getByRole("heading", { name: "Account Information" }))
      .toBeVisible();

    // Check for key form fields
    await expect.element(page.getByLabelText("Email")).toBeVisible();
    await expect.element(page.getByLabelText("Password")).toBeVisible();

    // Check for the submit button
    await expect
      .element(page.getByRole("button", { name: "Log In" }))
      .toBeVisible();
  });

  test("displays validation errors for password field", async () => {
    renderWithProviders(
      <BrowserRouter>
        <Login />
      </BrowserRouter>,
    );

    const passwordInput = page.getByLabelText("Password");
    const offInput = page.getByRole("heading", { name: "Account Information" });

    // Enter no password
    await userEvent.click(passwordInput); // Blur current password
    await userEvent.click(offInput); //Click off of it

    await expect.element(page.getByText("Please enter password")).toBeDefined();
  });

  test("displays validation errors for email field", async () => {
    renderWithProviders(
      <BrowserRouter>
        <Login />
      </BrowserRouter>,
    );

    const emailInput = page.getByLabelText("Email");
    const offInput = page.getByRole("heading", { name: "Account Information" });

    // Enter no email
    await userEvent.click(emailInput); // Blur current email
    await userEvent.click(offInput); //Click off of it

    await expect.element(page.getByText("Please enter email")).toBeDefined();

    // Enter a bad email
    await userEvent.click(emailInput);
    await userEvent.type(emailInput, "bademail");

    await expect.element(page.getByText("Invalid email format")).toBeDefined();
  });

  test("button is disabled when form is not dirty", async () => {
    renderWithProviders(
      <BrowserRouter>
        <Login />
      </BrowserRouter>,
    );
    const submitButton = page.getByRole("button", { name: "Log In" });
    await expect.element(submitButton).toBeDisabled();
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(
      <BrowserRouter>
        <Login />
      </BrowserRouter>,
    );

    // Check accessibility of the rendered component
    await a11y.isAccessible(container);
  });
});
