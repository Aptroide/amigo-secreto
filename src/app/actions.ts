"use server";

import { redirect } from "next/navigation";
import { createEvent, revealReceiver, saveWishlist, ValidationError } from "@/lib/events";
import { getStore } from "@/lib/store";

export type FormState = { error?: string; saved?: boolean };

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "");

export async function createEventAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const excludedA = formData.getAll("excludedA").map(String);
  const excludedB = formData.getAll("excludedB").map(String);
  let created: { eventId: string; organizerToken: string };
  try {
    created = await createEvent(getStore(), {
      name: text(formData, "name"),
      budgetUsd: Number(text(formData, "budgetUsd").replace(",", ".")),
      date: text(formData, "date"),
      names: formData.getAll("names").map(String),
      exclusions: excludedA
        .map((a, i): [string, string] => [a, excludedB[i] ?? ""])
        // Only fully empty rows are ignored; half-filled ones are rejected by createEvent.
        .filter(([a, b]) => a || b),
    });
  } catch (e) {
    if (e instanceof ValidationError) return { error: e.message };
    throw e;
  }
  redirect(`/o/${created.eventId}/${created.organizerToken}`);
}

export async function revealAction(formData: FormData) {
  const eventId = text(formData, "eventId");
  const token = text(formData, "token");
  await revealReceiver(getStore(), eventId, token);
  redirect(`/s/${eventId}/${token}`);
}

export async function saveWishlistAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await saveWishlist(getStore(), text(formData, "eventId"), text(formData, "token"), {
      text: text(formData, "wishlist"),
      categories: formData.getAll("categories").map(String),
    });
    return { saved: true };
  } catch (e) {
    if (e instanceof ValidationError) return { error: e.message };
    throw e;
  }
}
