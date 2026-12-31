import { expect, test } from "bun:test";

import { isNewer } from "./version";

test("an update is offered only for a higher version", () => {
  expect(isNewer("v1.0.12", "1.0.9")).toBe(true);
  expect(isNewer("v1.1.0", "1.0.40")).toBe(true);
  expect(isNewer("v1.0.9", "1.0.9")).toBe(false);
  expect(isNewer("v1.0.3", "1.0.9")).toBe(false);
});
