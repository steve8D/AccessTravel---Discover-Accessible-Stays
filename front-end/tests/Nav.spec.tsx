import React from "react";
import { expect, test, describe, vi } from "vitest";
import { userEvent, page } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import Nav from "../src/Nav";
import { BrowserRouter } from "react-router";
import { renderWithProviders } from "./utilities";

// Mock react-router to spy on useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("Nav component", () => {
  test("renders AccessTravel logo and Login button", async () => {
    renderWithProviders(
      <BrowserRouter>
        <Nav />
      </BrowserRouter>,
    );

    const accessTravelLogo = page.getByAltText("AccessTravel Logo");
    expect(accessTravelLogo).toBeDefined();

    const buttonElement = page.getByRole("button", { name: /go to homepage/i });
    await userEvent.click(buttonElement);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith("/");

    const loginButton = page.getByText("Login");
    expect(loginButton).toBeDefined();
    expect(loginButton).toHaveRole("button");
  });

  test("clicking Login button dispatches openLoginModal action", async () => {
    // Render the component with a real store to check state changes
    const { store } = renderWithProviders(
      <BrowserRouter>
        <Nav />
      </BrowserRouter>,
    );

    const loginButton = page.getByRole("button", { name: "Login" });
    await userEvent.click(loginButton);

    // Assert that the state in the Redux store has been updated correctly
    const state = store.getState();
    expect(state.ui.isLoginModalOpen).toBe(true);
    expect(state.ui.isSignupModalOpen).toBe(false);
  });

  test("is accessible", async () => {
    const { container } = renderWithProviders(
      <BrowserRouter>
        <Nav />
      </BrowserRouter>,
    );

    await a11y.isAccessible(container);
  });
});
