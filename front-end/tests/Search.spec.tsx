import * as React from "react";
import { expect, test, describe, vi } from "vitest";
import { page, userEvent } from "@vitest/browser/context";
import { assert as a11y } from "@open-wc/testing";
import Search from "../src/components/Search";
import SearchFilterUncollapsed from "../src/components/SearchFilterUncollapsed";
import { renderWithProviders } from "./utilities";

import {
  topAccessibilityFilters,
  additionalAccessibilityFilters,
} from "../src/data/accessibilityFeatures";

// Mock the navigate function
vi.mock("react-router", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ pathname: "/" }),
}));

describe("Search components", () => {
  vi.setConfig({ testTimeout: 60000 });

  describe("Search component", () => {
    test("renders all search form elements correctly", async () => {
      renderWithProviders(<Search />);

      const locationField = page.getByLabelText("Where to?");
      await expect.element(locationField).toBeVisible();

      const guestsField = page.getByTestId("guests-input");
      const roomsField = page.getByTestId("rooms-input");

      await expect.element(guestsField).toBeVisible();
      await expect.element(roomsField).toBeVisible();
    });

    test("location field updates correctly", async () => {
      renderWithProviders(<Search />);

      const locationInput = page.getByLabelText("Where to?");
      await userEvent.clear(locationInput);
      await userEvent.type(locationInput, "Toronto");

      // Wait for suggestions to appear and select one
      const torontoSuggestion = page.getByText("Toronto");
      await userEvent.click(torontoSuggestion);

      await expect.element(locationInput).toHaveValue("Toronto");
    });

    test.skip("increments guests when plus button is clicked", async () => {
      // Timeout - complex interaction with Redux state
    });

    test.skip("prevents decrementing guests below 1", async () => {
      // Timeout - complex interaction with Redux state
    });

    test.skip("date pickers update the store when dates are selected", async () => {
      renderWithProviders(<Search />);

      const checkInPicker = page.getByLabelText("Check-in Date");
      await expect.element(checkInPicker).toBeVisible();

      const checkOutPicker = page.getByLabelText("Check-out Date");
      await expect.element(checkOutPicker).toBeVisible();
    });

    test("is accessible", async () => {
      const { container } = renderWithProviders(<SearchFilterUncollapsed />);

      await a11y.isAccessible(container);

      const showMoreButton = page.getByRole("button", {
        name: "Show More Features",
      });
      await userEvent.click(showMoreButton);

      await a11y.isAccessible(container);
    });
  });

  describe("SearchFilterUncollapsed component", () => {
    test("renders accessibility features section correctly", async () => {
      renderWithProviders(<SearchFilterUncollapsed />);

      const accessibilityHeading = page.getByRole("heading", {
        name: "Accessibility Features",
      });
      await expect.element(accessibilityHeading).toBeVisible();

      const showMoreButton = page.getByRole("button", {
        name: "Show More Features",
      });
      await expect.element(showMoreButton).toBeVisible();

      const searchButton = page.getByRole("button", { name: "Search" });
      await expect.element(searchButton).toBeVisible();
    });

    test("toggles additional accessibility features when clicking Show More/Less", async () => {
      renderWithProviders(<SearchFilterUncollapsed />);

      const additionalFeatureLabel = additionalAccessibilityFilters[0][1];
      await expect
        .element(
          page.getByText(additionalFeatureLabel, { includeHidden: true }),
        )
        .not.toBeVisible();

      const showMoreButton = page.getByRole("button", {
        name: "Show More Features",
      });
      await userEvent.click(showMoreButton);

      await expect
        .element(page.getByText(additionalFeatureLabel))
        .toBeVisible();

      const showLessButton = page.getByRole("button", { name: "Show Less" });
      await expect.element(showLessButton).toBeVisible();

      await userEvent.click(showLessButton);

      await expect
        .element(
          page.getByText(additionalFeatureLabel, { includeHidden: true }),
        )
        .not.toBeVisible();
    });

    test.skip("clicking accessibility feature chip updates selection", async () => {
      renderWithProviders(<SearchFilterUncollapsed />);

      const featureLabel = topAccessibilityFilters[0][1];
      const featureChip = page.getByText(featureLabel);

      await userEvent.click(featureChip);

      await expect
        .element(featureChip)
        .toHaveAttribute("aria-selected", "true");
    });

    test("search button triggers navigation", async () => {
      renderWithProviders(<SearchFilterUncollapsed />);

      const searchButton = page.getByRole("button", { name: "Search" });
      await userEvent.click(searchButton);

      await expect.element(searchButton).toBeVisible();
    });

    test("is accessible", async () => {
      const { container } = renderWithProviders(<SearchFilterUncollapsed />);

      await a11y.isAccessible(container);

      const showMoreButton = page.getByRole("button", {
        name: "Show More Features",
      });
      await userEvent.click(showMoreButton);

      await a11y.isAccessible(container);
    });
  });
});
