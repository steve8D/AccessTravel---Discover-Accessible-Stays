import React from "react";
import { expect, test, describe } from "vitest";
import { render } from "vitest-browser-react"; // Using fireEvent for menu interactions as userEvent can be tricky with portals/menus
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import AuthNav from "../src/AuthNav";
import { BrowserRouter } from "react-router";

describe("AuthNav component", () => {
  const mockUserName = "Test User";

  test("renders AccessTravel logo and user avatar", async () => {
    render(
      <BrowserRouter>
        <AuthNav name={mockUserName} />
      </BrowserRouter>,
    );

    const accessTravelLink = page.getByText("AccessTravel");
    expect(accessTravelLink).toBeDefined();
    expect(accessTravelLink).toHaveAttribute("href", "/");

    const userAvatar = page.getByRole("img", { name: mockUserName });
    expect(userAvatar).toBeDefined();
  });

  test("opens menu on avatar click", async () => {
    render(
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
    render(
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
    render(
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
    const { container, getByRole } = render(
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
