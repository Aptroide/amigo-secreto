"use client";

import { startTransition, useActionState, useState } from "react";
import { saveWishlistAction, type FormState } from "@/app/actions";
import { GIFT_CATEGORIES } from "@/lib/gift-categories";
import type { Wishlist } from "@/lib/store";

export function WishlistForm({ eventId, token, initial }: { eventId: string; token: string; initial: Wishlist }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveWishlistAction, {});
  const [text, setText] = useState(initial.text);
  const [items, setItems] = useState(initial.items);
  const [dirty, setDirty] = useState(false);

  const toggle = (id: string) => {
    setItems((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    setDirty(true);
  };

  return (
    <form
      // onSubmit instead of `action`: React resets forms after a successful action, which unchecks
      // the checkboxes on screen even though they are still selected.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setDirty(false);
        startTransition(() => formAction(fd));
      }}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="token" value={token} />

      <label className="flex flex-col gap-1">
        <span className="text-lg font-semibold">¿Qué te gustaría recibir?</span>
        <textarea
          name="wishlist"
          rows={6}
          className="max-sm:h-80"
          maxLength={500}
          placeholder={
            "Escribe lo que te gustaría. Por ejemplo:\n" +
            "• Una bufanda azul, talla M\n" +
            "• Algo específico: pega el link o di dónde lo venden\n" +
            "Abajo también puedes elegir categorías."
          }
          value={text}
          onChange={(e) => { setText(e.target.value); setDirty(true); }}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-base text-gray-700">
          También puedes elegir algunas ideas (opcional). Toca una categoría para ver las opciones:
        </legend>
        <div className="grid gap-2 sm:grid-cols-2 sm:items-start">
          {GIFT_CATEGORIES.map((c) => {
            const chosen = c.items.filter((i) => items.includes(i.id)).length;
            return (
              // Starts open when it already has choices, so people see what they picked.
              <details key={c.id} open={initial.items.some((id) => id.startsWith(`${c.id}-`))} className="wish-category">
                <summary
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 px-3 py-2 text-base ${
                    chosen ? "border-red-700 bg-red-50 font-semibold" : "border-gray-300 bg-white"
                  }`}
                >
                  <span className="wish-arrow" aria-hidden="true">▸</span>
                  <span className="flex-1">
                    {c.emoji} {c.title}
                  </span>
                  {chosen > 0 && (
                    <span className="rounded-full bg-red-700 px-2 text-sm text-white" aria-label={`${chosen} elegidas`}>
                      {chosen}
                    </span>
                  )}
                </summary>
                <div className="flex flex-wrap gap-2 px-1 pt-2 pb-1">
                  {c.items.map((item) => {
                    const checked = items.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-1 cursor-pointer text-base ${
                          checked ? "border-red-700 bg-red-50 font-semibold" : "border-gray-300 bg-white"
                        }`}
                      >
                        <input
                          type="checkbox"
                          name="items"
                          value={item.id}
                          checked={checked}
                          onChange={() => toggle(item.id)}
                          className="h-5 w-5 shrink-0 accent-red-700"
                        />
                        {item.title}
                      </label>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
      </fieldset>

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Guardando…" : "💾 Guardar mi lista"}
      </button>
      {state.saved && !dirty && !pending && <p role="status" className="font-semibold text-green-800">✅ ¡Guardado!</p>}
      {state.error && <p role="alert" className="font-semibold text-red-800">⚠️ {state.error}</p>}
    </form>
  );
}
