import { Redis } from "@upstash/redis";

/** `items` are gift subcategory ids (see gift-categories.ts). */
export type Wishlist = { text: string; items: string[] };

export type StoredParticipant = { id: string; name: string; token: string };

/** Written once when the draw is made; never modified afterwards. */
export type StoredEvent = {
  id: string;
  name: string;
  budgetUsd: number;
  date: string | null;
  organizerToken: string;
  participants: StoredParticipant[];
  /** giver participant id -> receiver participant id */
  assignments: Record<string, string>;
  createdAt: string;
};

/** Mutable per-participant state, kept apart from the event so concurrent writes never overwrite each other. */
export type EventState = {
  seen: Record<string, string>;
  wishlists: Record<string, Wishlist>;
};

export interface Store {
  saveEvent(event: StoredEvent): Promise<void>;
  getEvent(id: string): Promise<StoredEvent | null>;
  getState(id: string): Promise<EventState>;
  markSeen(id: string, participantId: string): Promise<void>;
  setWishlist(id: string, participantId: string, wishlist: Wishlist): Promise<void>;
}

export class MemoryStore implements Store {
  private events = new Map<string, StoredEvent>();
  private states = new Map<string, EventState>();

  size() {
    return this.events.size;
  }
  private state(id: string) {
    let s = this.states.get(id);
    if (!s) {
      s = { seen: {}, wishlists: {} };
      this.states.set(id, s);
    }
    return s;
  }
  async saveEvent(event: StoredEvent) {
    this.events.set(event.id, structuredClone(event));
  }
  async getEvent(id: string) {
    const e = this.events.get(id);
    return e ? structuredClone(e) : null;
  }
  async getState(id: string) {
    return structuredClone(this.state(id));
  }
  async markSeen(id: string, participantId: string) {
    this.state(id).seen[participantId] ??= new Date().toISOString();
  }
  async setWishlist(id: string, participantId: string, wishlist: Wishlist) {
    this.state(id).wishlists[participantId] = structuredClone(wishlist);
  }
}

class RedisStore implements Store {
  constructor(private redis: Redis) {}

  async saveEvent(event: StoredEvent) {
    // NX: an event id is never overwritten.
    const ok = await this.redis.set(`event:${event.id}`, event, { nx: true });
    if (ok === null) throw new Error("Event id collision");
  }
  async getEvent(id: string) {
    return (await this.redis.get<StoredEvent>(`event:${id}`)) ?? null;
  }
  async getState(id: string) {
    const [seen, wishlists] = await Promise.all([
      this.redis.hgetall<Record<string, string>>(`event:${id}:seen`),
      this.redis.hgetall<Record<string, Wishlist>>(`event:${id}:wish`),
    ]);
    return { seen: seen ?? {}, wishlists: wishlists ?? {} };
  }
  async markSeen(id: string, participantId: string) {
    await this.redis.hsetnx(`event:${id}:seen`, participantId, new Date().toISOString());
  }
  async setWishlist(id: string, participantId: string, wishlist: Wishlist) {
    // Text and categories are one field, written atomically.
    await this.redis.hset(`event:${id}:wish`, { [participantId]: wishlist });
  }
}

const globalForStore = globalThis as unknown as { memoryStore?: MemoryStore };

export function getStore(): Store {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  if (url) return new RedisStore(Redis.fromEnv());
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Missing Redis credentials: connect Upstash for Redis to the Vercel project (see README).",
    );
  }
  // Local development only: data lives in memory and is lost on restart.
  globalForStore.memoryStore ??= new MemoryStore();
  return globalForStore.memoryStore;
}
