import { beforeEach, describe, expect, it } from "vitest";
import {
  createEvent,
  getOrganizerView,
  getParticipantView,
  revealReceiver,
  saveWishlist,
  ValidationError,
} from "./events";
import { MemoryStore } from "./store";

const baseInput = {
  name: "Navidad 2026",
  budgetUsd: 30,
  date: "2026-12-24",
  names: ["Ana", "Beto", "Carla", "Dani"],
  exclusions: [["Ana", "Beto"]] as [string, string][],
};

let store: MemoryStore;
beforeEach(() => {
  store = new MemoryStore();
});

async function setup() {
  const { eventId, organizerToken } = await createEvent(store, baseInput);
  const org = await getOrganizerView(store, eventId, organizerToken);
  if (!org) throw new Error("organizer view missing");
  return { eventId, organizerToken, org };
}

describe("createEvent validation", () => {
  const cases: [string, Partial<typeof baseInput>, string][] = [
    ["empty name", { name: "  " }, "Escribe un nombre para el intercambio."],
    ["zero budget", { budgetUsd: 0 }, "El precio máximo tiene que ser un número mayor a 0."],
    ["NaN budget", { budgetUsd: Number.NaN }, "El precio máximo tiene que ser un número mayor a 0."],
    ["too few people", { names: ["Ana", "Beto"], exclusions: [] }, "Se necesitan al menos 3 personas."],
    ["duplicate names", { names: ["Ana", "ana ", "Carla"], exclusions: [] }, "Hay nombres repetidos: Ana. Agrega un apellido o apodo para distinguirlos."],
    ["exclusion with unknown name", { exclusions: [["Ana", "Zoe"]] }, "La exclusión usa un nombre que no está en la lista: Zoe."],
    ["incomplete exclusion", { exclusions: [["Ana", ""]] }, "Elige las dos personas de cada pareja, o quita esa pareja."],
    ["exclusion with same person", { exclusions: [["Ana", "Ana"]] }, "Una exclusión tiene que tener dos personas distintas."],
    ["bad date", { date: "24/12/2026" }, "La fecha no es válida."],
    ["budget over 10000", { budgetUsd: 10001 }, "El precio máximo no puede pasar de 10000 dólares."],
    ["event name over 60 chars", { name: "x".repeat(61) }, "El nombre del intercambio puede tener hasta 60 letras."],
    ["person name over 40 chars", { names: ["Ana", "Beto", "y".repeat(41)], exclusions: [] }, "Cada nombre puede tener hasta 40 letras."],
    ["more than 50 people", { names: Array.from({ length: 51 }, (_, i) => `P${i}`), exclusions: [] }, "Se pueden anotar hasta 50 personas."],
    ["impossible exclusions", { names: ["Ana", "Beto", "Carla"], exclusions: [["Ana", "Beto"], ["Ana", "Carla"]] }, "No se puede hacer el sorteo con estas exclusiones. Quita alguna e inténtalo de nuevo."],
  ];
  for (const [label, override, message] of cases) {
    it(`rejects ${label} and stores nothing`, async () => {
      await expect(createEvent(store, { ...baseInput, ...override })).rejects.toThrow(message);
      await expect(createEvent(store, { ...baseInput, ...override })).rejects.toBeInstanceOf(ValidationError);
      expect(store.size()).toBe(0);
    });
  }

  it("ignores blank name rows and trims names", async () => {
    const { eventId, organizerToken } = await createEvent(store, {
      ...baseInput,
      names: [" Ana ", "", "Beto", "  ", "Carla"],
      exclusions: [],
    });
    const org = await getOrganizerView(store, eventId, organizerToken);
    expect(org?.participants.map((p) => p.name)).toEqual(["Ana", "Beto", "Carla"]);
  });

  it("accepts an empty date", async () => {
    const { eventId, organizerToken } = await createEvent(store, { ...baseInput, date: "" });
    expect((await getOrganizerView(store, eventId, organizerToken))?.date).toBeNull();
  });
});

describe("organizer view", () => {
  it("lists participants with links tokens and status, but never assignments", async () => {
    const { org } = await setup();
    expect(org.eventName).toBe("Navidad 2026");
    expect(org.budgetUsd).toBe(30);
    expect(org.date).toBe("2026-12-24");
    expect(org.participants).toHaveLength(4);
    for (const p of org.participants) {
      expect(p.token).toMatch(/^[A-Za-z0-9_-]{20,}$/);
      expect(p.seen).toBe(false);
      expect(p.hasWishlist).toBe(false);
    }
    expect(JSON.stringify(org)).not.toMatch(/receiver|assignment/i);
  });

  it("returns null for a wrong organizer token or unknown event", async () => {
    const { eventId, org } = await setup();
    expect(await getOrganizerView(store, eventId, "wrong")).toBeNull();
    expect(await getOrganizerView(store, eventId, org.participants[0].token)).toBeNull();
    expect(await getOrganizerView(store, "nope", "x")).toBeNull();
  });
});

describe("participant flow", () => {
  it("shows own data without revealing the receiver until reveal", async () => {
    const { eventId, organizerToken, org } = await setup();
    const ana = org.participants.find((p) => p.name === "Ana")!;
    const view = await getParticipantView(store, eventId, ana.token);
    expect(view).toMatchObject({ eventName: "Navidad 2026", budgetUsd: 30, date: "2026-12-24", myName: "Ana", myWishlist: { text: "", items: [] } });
    expect(view?.receiver).toBeNull();
    // Opening the page alone (e.g. a WhatsApp link preview) does not count as seen.
    const status = await getOrganizerView(store, eventId, organizerToken);
    expect(status?.participants.find((p) => p.name === "Ana")?.seen).toBe(false);
  });

  it("reveal returns the receiver (never self, never excluded) and marks as seen", async () => {
    const { eventId, organizerToken, org } = await setup();
    const ana = org.participants.find((p) => p.name === "Ana")!;
    const receiver = await revealReceiver(store, eventId, ana.token);
    expect(receiver).not.toBeNull();
    expect(["Carla", "Dani"]).toContain(receiver!.name);
    const status = await getOrganizerView(store, eventId, organizerToken);
    expect(status?.participants.find((p) => p.name === "Ana")?.seen).toBe(true);
    const again = await getParticipantView(store, eventId, ana.token);
    expect(again?.receiver?.name).toBe(receiver!.name);
  });

  it("the giver sees the receiver's wishlist", async () => {
    const { eventId, organizerToken, org } = await setup();
    const ana = org.participants.find((p) => p.name === "Ana")!;
    const receiverName = (await revealReceiver(store, eventId, ana.token))!.name;
    const receiver = org.participants.find((p) => p.name === receiverName)!;
    const wish = { text: "Me gustan las plantas", items: ["cocina-tazas", "plantas-macetas"] }; // catalog order, no repeats
    await saveWishlist(store, eventId, receiver.token, { text: "  Me gustan las plantas  ", items: ["plantas-macetas", "cocina-tazas", "plantas-macetas"] });
    expect((await revealReceiver(store, eventId, ana.token))?.wishlist).toEqual(wish);
    expect((await getParticipantView(store, eventId, receiver.token))?.myWishlist).toEqual(wish);
    const status = await getOrganizerView(store, eventId, organizerToken);
    expect(status?.participants.find((p) => p.name === receiverName)?.hasWishlist).toBe(true);
  });

  it("rejects a wishlist over 500 characters and keeps the previous one", async () => {
    const { eventId, org } = await setup();
    const ana = org.participants[0];
    await saveWishlist(store, eventId, ana.token, { text: "libros", items: ["leer-novela"] });
    await expect(saveWishlist(store, eventId, ana.token, { text: "x".repeat(501), items: [] })).rejects.toThrow(
      "La lista de deseos puede tener hasta 500 letras.",
    );
    expect((await getParticipantView(store, eventId, ana.token))?.myWishlist).toEqual({ text: "libros", items: ["leer-novela"] });
  });

  for (const [label, bad] of [["an unknown subcategory", "tecnologia-autos"], ["a whole category instead of a subcategory", "leer"]]) {
    it(`rejects ${label} and keeps the previous wishlist`, async () => {
      const { eventId, org } = await setup();
      const ana = org.participants[0];
      await saveWishlist(store, eventId, ana.token, { text: "", items: ["leer-novela"] });
      await expect(saveWishlist(store, eventId, ana.token, { text: "", items: ["leer-novela", bad] })).rejects.toThrow(
        "Una de las opciones elegidas no es válida.",
      );
      expect((await getParticipantView(store, eventId, ana.token))?.myWishlist).toEqual({ text: "", items: ["leer-novela"] });
    });
  }

  it("subcategories alone count as a wishlist for the organizer", async () => {
    const { eventId, organizerToken, org } = await setup();
    await saveWishlist(store, eventId, org.participants[0].token, { text: "  ", items: ["casa-velas"] });
    const status = await getOrganizerView(store, eventId, organizerToken);
    expect(status?.participants[0].hasWishlist).toBe(true);
    expect(status?.participants[1].hasWishlist).toBe(false);
  });

  it("returns null / rejects for an invalid participant token", async () => {
    const { eventId, organizerToken } = await setup();
    expect(await getParticipantView(store, eventId, "wrong")).toBeNull();
    expect(await getParticipantView(store, eventId, organizerToken)).toBeNull();
    expect(await revealReceiver(store, eventId, "wrong")).toBeNull();
    expect(await revealReceiver(store, eventId, organizerToken)).toBeNull();
    await expect(saveWishlist(store, eventId, organizerToken, { text: "hola", items: [] })).rejects.toThrow("Link no válido.");
    await expect(saveWishlist(store, eventId, "wrong", { text: "hola", items: [] })).rejects.toThrow("Link no válido.");
  });
});
