import { randomInt } from "node:crypto";

export class DrawError extends Error {}

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Assigns each id a receiver: everyone gives once and receives once, nobody gets
 * themselves, and excluded pairs never get each other (in either direction).
 * Returns a map giver -> receiver. Randomized backtracking, fine for family-sized groups.
 */
export function draw(ids: string[], exclusions: [string, string][]): Record<string, string> {
  const forbidden = new Set<string>();
  for (const [a, b] of exclusions) {
    forbidden.add(`${a}\u0000${b}`);
    forbidden.add(`${b}\u0000${a}`);
  }
  const givers = shuffle(ids);
  const taken = new Set<string>();
  const result: Record<string, string> = {};

  const assign = (index: number): boolean => {
    if (index === givers.length) return true;
    const giver = givers[index];
    for (const receiver of shuffle(ids)) {
      if (receiver === giver || taken.has(receiver) || forbidden.has(`${giver}\u0000${receiver}`)) continue;
      taken.add(receiver);
      result[giver] = receiver;
      if (assign(index + 1)) return true;
      taken.delete(receiver);
      delete result[giver];
    }
    return false;
  };

  if (!assign(0)) {
    throw new DrawError("No se puede hacer el sorteo con estas exclusiones. Quitá alguna e intentá de nuevo.");
  }
  return result;
}
