import { beforeAll, afterEach, afterAll } from "vitest";
import { server } from "./mocks/node.ts";

beforeAll(() => server.start());
afterEach(() => server.resetHandlers());
afterAll(() => server.stop());
