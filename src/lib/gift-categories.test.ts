import { expect, it } from "vitest";
import { GIFT_CATEGORIES, GIFT_ITEMS } from "./gift-categories";

it("every category and subcategory has a unique stable id", () => {
  const ids = [...GIFT_CATEGORIES.map((c) => c.id), ...GIFT_ITEMS.map((i) => i.id)];
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(id).toMatch(/^[a-z]+(-[a-z]+)?$/);
});

it("every category has subcategories, each prefixed by its category id", () => {
  for (const c of GIFT_CATEGORIES) {
    expect(c.items.length).toBeGreaterThanOrEqual(3);
    for (const item of c.items) expect(item.id.startsWith(`${c.id}-`)).toBe(true);
  }
});
