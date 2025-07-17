import React from "react";
import { expect, test, describe, vi } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import AuthNav from "../src/AuthNav";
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

describe("AuthNav component", () => {
  const mockUserName = "Test User";

  test("renders AccessTravel logo and user avatar", async () => {
    renderWithProviders(
      <BrowserRouter>
        <AuthNav name={mockUserName} />
      </BrowserRouter>,
    );

    const accessTravelLogo = page.getByAltText("AccessTravel Logo");
    expect(accessTravelLogo).toBeDefined();

    const buttonElement = page.getByRole("button", { name: /go to homepage/i });
    await userEvent.click(buttonElement);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith("/");

    const userAvatar = page.getByRole("img", { name: mockUserName });
    expect(userAvatar).toBeDefined();
  });

  test("opens menu on avatar click", async () => {
    renderWithProviders(
      <BrowserRouter>
        <AuthNav name={mockUserName} />
      </BrowserRouter>,
    );

    const userAvatarButton = page.getByRole("button", {
      name: "Open settings",
    });

    // Before click, menu should not be present
    expect(
      page.getByRole("menuitem", {
        name: "Manage Account",
        // Need to includeHidden because the menu is not visible initially
        // but the check will fail if this option is not set
        includeHidden: true,
      }),
    ).not.toBeVisible();

    await userEvent.click(userAvatarButton);

    // After click, menu should be present
    const menu = page.getByRole("menu");
    expect(menu).toBeVisible();

    // Check menu items are visible
    expect(
      page.getByRole("menuitem", { name: "Manage Account" }),
    ).toBeVisible();
    expect(page.getByRole("menuitem", { name: "View Bookings" })).toBeVisible();
    expect(page.getByRole("menuitem", { name: "Logout" })).toBeVisible();
  });

  test("closes menu when a menu item is clicked", async () => {
    renderWithProviders(
      <BrowserRouter>
        <AuthNav name={mockUserName} />
      </BrowserRouter>,
    );

    const userAvatarButton = page.getByRole("button", {
      name: "Open settings",
    });

    // Open the menu
    await userEvent.click(userAvatarButton);
    const menu = page.getByRole("menu");
    expect(menu).toBeVisible();

    // Get a menu item and click it
    const logoutMenuItem = page.getByRole("menuitem", {
      name: "Manage Account",
    });

    await userEvent.click(logoutMenuItem);

    // Menu should be closed
    const logoutMenuItemHidden = page.getByRole("menuitem", {
      name: "Manage Account",
      includeHidden: true,
    });

    await expect.element(logoutMenuItemHidden).not.toBeVisible();
  });

  test("closes menu when clicking outside", async () => {
    renderWithProviders(
      <BrowserRouter>
        <AuthNav name={mockUserName} />
      </BrowserRouter>,
    );

    const userAvatarButton = page.getByRole("button", {
      name: "Open settings",
    });

    // Open the menu
    await userEvent.click(userAvatarButton);
    const menu = page.getByRole("menu");
    expect(menu).toBeVisible();

    // Simulate clicking outside the menu/component
    await userEvent.click(document.body);

    // Menu should be closed
    await expect
      .element(
        page.getByRole("menuitem", {
          name: "Manage Account",
          includeHidden: true,
        }),
      )
      .not.toBeVisible();
  });

  test("is accessible", async () => {
    const { container, getByRole } = renderWithProviders(
      <BrowserRouter>
        <AuthNav name={mockUserName} />
      </BrowserRouter>,
    );

    // Check accessibility of the rendered component
    await a11y.isAccessible(container);

    //Test accessibility when the menu is open
    const userAvatarButton = getByRole("button", {
      name: "Open settings",
    });

    await userEvent.click(userAvatarButton);
    await a11y.isAccessible(container);
  });
});
