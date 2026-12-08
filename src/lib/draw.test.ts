import { describe, expect, it } from "vitest";
import { draw, DrawError } from "./draw";

function checkValid(ids: string[], result: Record<string, string>) {
  expect(Object.keys(result).sort()).toEqual([...ids].sort());
  expect(Object.values(result).sort()).toEqual([...ids].sort());
  for (const [giver, receiver] of Object.entries(result)) {
    expect(receiver).not.toBe(giver);
  }
}

describe("draw", () => {
  it("everyone gives exactly once, receives exactly once, never to themselves", () => {
    const ids = ["a", "b", "c", "d", "e", "f"];
    for (let i = 0; i < 200; i++) checkValid(ids, draw(ids, []));
  });

  it("respects exclusions in both directions (couples never get each other)", () => {
    const ids = ["a", "b", "c", "d", "e"];
    const exclusions: [string, string][] = [
      ["a", "b"],
      ["c", "d"],
    ];
    for (let i = 0; i < 200; i++) {
      const result = draw(ids, exclusions);
      checkValid(ids, result);
      expect(result.a).not.toBe("b");
      expect(result.b).not.toBe("a");
      expect(result.c).not.toBe("d");
      expect(result.d).not.toBe("c");
    }
  });

  it("throws a DrawError when the exclusions make a draw impossible", () => {
    const ids = ["a", "b", "c"];
    const exclusions: [string, string][] = [
      ["a", "b"],
      ["a", "c"],
    ];
    expect(() => draw(ids, exclusions)).toThrow(DrawError);
    expect(() => draw(ids, exclusions)).toThrow(
      "No se puede hacer el sorteo con estas exclusiones. Quita alguna e inténtalo de nuevo.",
    );
  });

  it("fails fast on an impossible large group instead of hanging", { timeout: 2000 }, () => {
    const ids = Array.from({ length: 20 }, (_, i) => `p${i}`);
    const exclusions = ids.slice(1).map((x): [string, string] => ["p0", x]);
    expect(() => draw(ids, exclusions)).toThrow(DrawError);
  });

  it("finds the only possible draw in a tightly constrained group", () => {
    // Allowed pairs force a single cycle: a->b->c->d->a (or its reverse).
    const ids = ["a", "b", "c", "d"];
    const exclusions: [string, string][] = [["a", "c"], ["b", "d"]];
    for (let i = 0; i < 50; i++) checkValid(ids, draw(ids, exclusions));
  });
});
