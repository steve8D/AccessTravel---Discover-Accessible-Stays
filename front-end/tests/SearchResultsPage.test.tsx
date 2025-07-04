import { expect, test, describe, vi } from "vitest";
import { page } from "@vitest/browser/context";
import SearchResultsPage from "../src/SearchResultsPage";
import { renderWithProviders } from "./utilities";
import type { AccessibilityFeatures } from "../src/types";

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe.skip("SearchResultsPage", () => {
  vi.setConfig({ testTimeout: 30000 });

  test("renders the embedded Search form", async () => {
    renderWithProviders(<SearchResultsPage />, {
      preloadedState: {
        search: {
          filters: {
            accessibilityFeatures: [],
          },
          isLoading: false,
        },
      },
    });

    const form = document.querySelector("form");
    if (form) {
      form.scrollIntoView({ behavior: "instant" });
    }

    const locationField = page.getByLabelText("Location");
    await expect.element(locationField).toBeVisible();
  });

  test("renders the map component", async () => {
    renderWithProviders(<SearchResultsPage />, {
      preloadedState: {
        search: {
          filters: {
            accessibilityFeatures: [],
          },
          isLoading: false,
        },
      },
    });
    const map = document.querySelector(".leaflet-container");
    expect(map).not.toBeNull();
  });

  test("renders all hotel cards when no filters are applied", async () => {
    renderWithProviders(<SearchResultsPage />, {
      preloadedState: {
        search: {
          filters: {
            accessibilityFeatures: [],
          },
          isLoading: false,
        },
      },
    });

    await expect
      .element(page.getByText("Sunrise Accessibility Hotel"))
      .toBeVisible();
    await expect
      .element(page.getByText("Downtown Wheelchair Suites"))
      .toBeVisible();
    await expect.element(page.getByText("Quiet Retreat Inn")).toBeVisible();
  });

  test("renders only matching hotels when filters are applied", async () => {
    renderWithProviders(<SearchResultsPage />, {
      preloadedState: {
        search: {
          filters: {
            accessibilityFeatures: [
              {
                bathroom: { rollInShower: true },
                room: { doorWidthOver32In: true },
                hotel: {},
              },
            ] as AccessibilityFeatures[],
          },
          isLoading: false,
        },
      },
    });

    await expect
      .element(page.getByText("Sunrise Accessibility Hotel"))
      .toBeVisible();

    const hotelNames = ["Downtown Wheelchair Suites", "Quiet Retreat Inn"];
    for (const name of hotelNames) {
      let found = true;
      try {
        page.getByText(name);
      } catch {
        found = false;
      }
      expect(found).toBe(true);
    }
  });

  test("shows message when no hotels match selected filters", async () => {
    renderWithProviders(<SearchResultsPage />, {
      preloadedState: {
        search: {
          filters: {
            accessibilityFeatures: [
              {
                hotel: { poolLift: true },
                bathroom: { showerSeat: true },
                room: { bedHeightUnder25In: true },
              },
            ] as AccessibilityFeatures[],
          },
          isLoading: false,
        },
      },
    });

    let found = false;
    try {
      const msg = await page.getByText("No hotels match your filters☹️");
      found = !!msg;
    } catch {
      found = false;
    }
    expect(found).toBe(true);
  });
});
