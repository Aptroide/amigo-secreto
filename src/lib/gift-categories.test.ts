import { expect, it } from "vitest";
import { GIFT_CATEGORIES } from "./gift-categories";

it("every gift category has a unique stable id", () => {
  const ids = GIFT_CATEGORIES.map((c) => c.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(id).toMatch(/^[a-z]+$/);
});
