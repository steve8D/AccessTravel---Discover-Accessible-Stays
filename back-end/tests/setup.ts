import { vi } from "vitest";

// Mock mongoose
vi.mock("mongoose", async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
