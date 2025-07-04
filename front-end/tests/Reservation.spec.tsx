import React from "react";
import { describe, test, expect } from "vitest";
import { page } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import Reservations from "../src/components/Reservations";
import { mockReservations } from "../src/data/reservations";
import { renderWithProviders } from "./utilities";

const emptyPreloadedState = {};

describe.skip("Reservations Component", () => {
  test("renders headings", async () => {
    renderWithProviders(<Reservations />, emptyPreloadedState);
    await expect
      .element(page.getByRole("heading", { name: "Current Bookings" }))
      .toBeVisible();

    await expect
      .element(page.getByRole("heading", { name: "Past Bookings" }))
      .toBeVisible();
  });

  test("renders current reservations with cancel buttons", async () => {
    renderWithProviders(<Reservations />, emptyPreloadedState);
    const current = mockReservations.filter((r) => r.status === "confirmed");

    // Get the tables
    const tables = document.querySelectorAll("table");
    const currentTable = tables[0];

    // Check rows (including header row)
    const rows = currentTable.querySelectorAll("tr");
    await expect(rows.length).toBe(current.length + 1);

    // Check cancel buttons
    const cancelButtons = currentTable.querySelectorAll("button");
    await expect(cancelButtons.length).toBe(current.length);

    // Verify button text
    for (const button of cancelButtons) {
      await expect(button.textContent).toContain("Cancel Reservation");
    }
  });

  test("renders past reservations with correct review button state", async () => {
    renderWithProviders(<Reservations />, emptyPreloadedState);
    const past = mockReservations.filter((r) => r.status !== "confirmed");
    const reviewed = past.filter((r) => r.status === "reviewed");
    const notReviewed = past.filter((r) => r.status !== "reviewed");

    // Get past reservations table (second table)
    const tables = document.querySelectorAll("table");
    const pastTable = tables[1];

    // Check rows (including header row)
    const rows = pastTable.querySelectorAll("tr");
    await expect(rows.length).toBe(past.length + 1); // +1 for header

    // Check review buttons
    const reviewButtons = pastTable.querySelectorAll("button");
    await expect(reviewButtons.length).toBe(past.length);

    // Count enabled and disabled buttons
    const enabledButtons = Array.from(reviewButtons).filter(
      (button) => !button.hasAttribute("disabled"),
    );
    const disabledButtons = Array.from(reviewButtons).filter((button) =>
      button.hasAttribute("disabled"),
    );

    await expect(enabledButtons.length).toBe(reviewed.length);
    await expect(disabledButtons.length).toBe(notReviewed.length);

    // Verify button text
    for (const button of reviewButtons) {
      await expect(button.textContent).toContain("Add Review");
    }
  });

  // test timeout after 60s
  test.skip(
    "displays all reservation data fields correctly",
    async () => {
      renderWithProviders(<Reservations />, emptyPreloadedState);

      const reservation = mockReservations[0];

      // Check for table headers
      const headers = [
        "Check-in Date",
        "Check-out Date",
        "Hotel Name",
        "Room Name",
        "Total Cost",
        "Actions",
      ];

      for (const header of headers) {
        await expect.element(page.getByText(header)).toBeVisible();
      }

      // Check for reservation details
      await expect
        .element(page.getByText(reservation.checkInDate))
        .toBeVisible();
      await expect
        .element(page.getByText(reservation.checkOutDate))
        .toBeVisible();
      await expect.element(page.getByText(reservation.hotelName)).toBeVisible();
      await expect.element(page.getByText(reservation.roomName)).toBeVisible();
      await expect
        .element(page.getByText(`$${reservation.totalPrice}`))
        .toBeVisible();
    },
    { timeout: 60000 },
  );

  test("is accessible", async () => {
    const { container } = renderWithProviders(
      <Reservations />,
      emptyPreloadedState,
    );

    // Check accessibility of the rendered component
    await a11y.isAccessible(container);
  });
});
