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
 * Returns a map giver -> receiver.
 *
 * Bipartite matching with augmenting paths (Kuhn's algorithm) over shuffled orders:
 * polynomial time, so an impossible setup fails fast instead of hanging the server.
 */
export function draw(ids: string[], exclusions: [string, string][]): Record<string, string> {
  const forbidden = new Set<string>();
  for (const [a, b] of exclusions) {
    forbidden.add(`${a}\u0000${b}`);
    forbidden.add(`${b}\u0000${a}`);
  }
  const candidates = new Map(
    ids.map((giver) => [giver, shuffle(ids.filter((r) => r !== giver && !forbidden.has(`${giver}\u0000${r}`)))]),
  );
  const giverOf = new Map<string, string>(); // receiver -> giver

  const augment = (giver: string, visited: Set<string>): boolean => {
    for (const receiver of candidates.get(giver)!) {
      if (visited.has(receiver)) continue;
      visited.add(receiver);
      const current = giverOf.get(receiver);
      if (current === undefined || augment(current, visited)) {
        giverOf.set(receiver, giver);
        return true;
      }
    }
    return false;
  };

  for (const giver of shuffle(ids)) {
    if (!augment(giver, new Set())) {
      throw new DrawError("No se puede hacer el sorteo con estas exclusiones. Quita alguna e inténtalo de nuevo.");
    }
  }
  const result: Record<string, string> = {};
  for (const [receiver, giver] of giverOf) result[giver] = receiver;
  return result;
}
