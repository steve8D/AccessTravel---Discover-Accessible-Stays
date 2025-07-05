import { vi } from "vitest";

// Mock mongoose
vi.mock("mongoose", async () => {
  const actual = (await vi.importActual("mongoose")) as any;
  return {
    ...actual,
    connect: vi.fn(),
    connection: {
      once: vi.fn(),
    },
  };
});

// Add global mocks that might be needed across multiple test files
global.ReservationModel = vi.fn();
