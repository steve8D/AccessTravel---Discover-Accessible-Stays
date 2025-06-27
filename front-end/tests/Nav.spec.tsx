import React from "react";
import { expect, test, describe, vi } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import Nav from "../src/Nav";
import { BrowserRouter } from "react-router";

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
    const { getByText } = render(
      <BrowserRouter>
        <Nav />
      </BrowserRouter>,
    );

    const accessTravelLink = getByText("AccessTravel");
    expect(accessTravelLink).toBeDefined();
    expect(accessTravelLink).toHaveAttribute("href", "/");

    const loginButton = getByText("Login");
    expect(loginButton).toBeDefined();
    expect(loginButton).toHaveRole("button");
  });

  test("clicking Login button navigates to /login", async () => {
    const { getByText } = render(
      <BrowserRouter>
        <Nav />
      </BrowserRouter>,
    );

    const loginButton = getByText("Login");
    mockNavigate.mockClear();
    await userEvent.click(loginButton);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  test("is accessible", async () => {
    const { container } = render(
      <BrowserRouter>
        <Nav />
      </BrowserRouter>,
    );

    await a11y.isAccessible(container);
  });
});
