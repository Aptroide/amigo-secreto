import { randomBytes } from "node:crypto";
import { draw, DrawError } from "./draw";
import { GIFT_CATEGORIES } from "./gift-categories";
import type { Store, StoredEvent, Wishlist } from "./store";

export class ValidationError extends Error {}

export const LIMITS = {
  eventName: 60,
  personName: 40,
  people: 50,
  budgetUsd: 10000,
  wishlist: 500,
} as const;

export type CreateEventInput = {
  name: string;
  budgetUsd: number;
  date: string;
  names: string[];
  exclusions: [string, string][];
};

export type OrganizerView = {
  eventId: string;
  eventName: string;
  budgetUsd: number;
  date: string | null;
  participants: { id: string; name: string; token: string; seen: boolean; hasWishlist: boolean }[];
};

export type ParticipantView = {
  eventName: string;
  budgetUsd: number;
  date: string | null;
  myName: string;
  myWishlist: Wishlist;
  /** Only present once this person has tapped "reveal". */
  receiver: { name: string; wishlist: Wishlist } | null;
};

const EMPTY_WISHLIST: Wishlist = { text: "", categories: [] };
const CATEGORY_IDS = new Set(GIFT_CATEGORIES.map((c) => c.id));

const newToken = (bytes: number) => randomBytes(bytes).toString("base64url");
const nameKey = (name: string) => name.trim().toLocaleLowerCase("es");

function validDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(date);
}

export async function createEvent(
  store: Store,
  input: CreateEventInput,
): Promise<{ eventId: string; organizerToken: string }> {
  const name = input.name.trim();
  if (!name) throw new ValidationError("Escribe un nombre para el intercambio.");
  if (name.length > LIMITS.eventName)
    throw new ValidationError(`El nombre del intercambio puede tener hasta ${LIMITS.eventName} letras.`);

  const budgetUsd = input.budgetUsd;
  if (!Number.isFinite(budgetUsd) || budgetUsd <= 0)
    throw new ValidationError("El precio máximo tiene que ser un número mayor a 0.");
  if (budgetUsd > LIMITS.budgetUsd)
    throw new ValidationError(`El precio máximo no puede pasar de ${LIMITS.budgetUsd} dólares.`);

  const date = input.date.trim();
  if (date && !validDate(date)) throw new ValidationError("La fecha no es válida.");

  const names = input.names.map((n) => n.trim()).filter(Boolean);
  if (names.length < 3) throw new ValidationError("Se necesitan al menos 3 personas.");
  if (names.length > LIMITS.people)
    throw new ValidationError(`Se pueden anotar hasta ${LIMITS.people} personas.`);
  if (names.some((n) => n.length > LIMITS.personName))
    throw new ValidationError(`Cada nombre puede tener hasta ${LIMITS.personName} letras.`);

  const idByKey = new Map<string, string>();
  const repeated: string[] = [];
  names.forEach((n, i) => {
    if (idByKey.has(nameKey(n))) {
      const first = names.find((m) => nameKey(m) === nameKey(n))!;
      if (!repeated.includes(first)) repeated.push(first);
    } else {
      idByKey.set(nameKey(n), `p${i}`);
    }
  });
  if (repeated.length)
    throw new ValidationError(
      `Hay nombres repetidos: ${repeated.join(", ")}. Agrega un apellido o apodo para distinguirlos.`,
    );

  const exclusionIds: [string, string][] = input.exclusions.map(([a, b]) => {
    if (!a.trim() || !b.trim())
      throw new ValidationError("Elige las dos personas de cada pareja, o quita esa pareja.");
    for (const n of [a, b]) {
      if (!idByKey.has(nameKey(n)))
        throw new ValidationError(`La exclusión usa un nombre que no está en la lista: ${n.trim()}.`);
    }
    const ia = idByKey.get(nameKey(a))!;
    const ib = idByKey.get(nameKey(b))!;
    if (ia === ib) throw new ValidationError("Una exclusión tiene que tener dos personas distintas.");
    return [ia, ib];
  });

  const participants = names.map((n) => ({ id: idByKey.get(nameKey(n))!, name: n, token: newToken(16) }));
  let assignments: Record<string, string>;
  try {
    assignments = draw(participants.map((p) => p.id), exclusionIds);
  } catch (e) {
    if (e instanceof DrawError) throw new ValidationError(e.message);
    throw e;
  }

  const event: StoredEvent = {
    id: newToken(9),
    name,
    budgetUsd,
    date: date || null,
    organizerToken: newToken(16),
    participants,
    assignments,
    createdAt: new Date().toISOString(),
  };
  await store.saveEvent(event);
  return { eventId: event.id, organizerToken: event.organizerToken };
}

export async function getOrganizerView(
  store: Store,
  eventId: string,
  organizerToken: string,
): Promise<OrganizerView | null> {
  const event = await store.getEvent(eventId);
  if (!event || event.organizerToken !== organizerToken) return null;
  const state = await store.getState(eventId);
  return {
    eventId: event.id,
    eventName: event.name,
    budgetUsd: event.budgetUsd,
    date: event.date,
    participants: event.participants.map((p) => ({
      id: p.id,
      name: p.name,
      token: p.token,
      seen: Boolean(state.seen[p.id]),
      hasWishlist: Boolean(state.wishlists[p.id]?.text || state.wishlists[p.id]?.categories.length),
    })),
  };
}

async function findParticipant(store: Store, eventId: string, token: string) {
  const event = await store.getEvent(eventId);
  const me = event?.participants.find((p) => p.token === token);
  return event && me ? { event, me } : null;
}

export async function getParticipantView(
  store: Store,
  eventId: string,
  token: string,
): Promise<ParticipantView | null> {
  const found = await findParticipant(store, eventId, token);
  if (!found) return null;
  const { event, me } = found;
  const state = await store.getState(eventId);
  const receiver = event.participants.find((p) => p.id === event.assignments[me.id])!;
  return {
    eventName: event.name,
    budgetUsd: event.budgetUsd,
    date: event.date,
    myName: me.name,
    myWishlist: state.wishlists[me.id] ?? EMPTY_WISHLIST,
    receiver: state.seen[me.id]
      ? { name: receiver.name, wishlist: state.wishlists[receiver.id] ?? EMPTY_WISHLIST }
      : null,
  };
}

/** Marks the person as having seen their draw and returns who they give a gift to. */
export async function revealReceiver(
  store: Store,
  eventId: string,
  token: string,
): Promise<{ name: string; wishlist: Wishlist } | null> {
  const found = await findParticipant(store, eventId, token);
  if (!found) return null;
  await store.markSeen(eventId, found.me.id);
  return (await getParticipantView(store, eventId, token))?.receiver ?? null;
}

export async function saveWishlist(store: Store, eventId: string, token: string, input: Wishlist) {
  const found = await findParticipant(store, eventId, token);
  if (!found) throw new ValidationError("Link no válido.");
  const text = input.text.trim();
  if (text.length > LIMITS.wishlist)
    throw new ValidationError(`La lista de deseos puede tener hasta ${LIMITS.wishlist} letras.`);
  if (!input.categories.every((c) => CATEGORY_IDS.has(c)))
    throw new ValidationError("Una de las categorías elegidas no es válida.");
  // Stored in catalog order, without repeats.
  const categories = GIFT_CATEGORIES.map((c) => c.id).filter((id) => input.categories.includes(id));
  await store.setWishlist(eventId, found.me.id, { text, categories });
}
