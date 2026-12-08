"use client";

import { startTransition, useActionState, useState } from "react";
import { saveWishlistAction, type FormState } from "@/app/actions";
import { GIFT_CATEGORIES } from "@/lib/gift-categories";
import type { Wishlist } from "@/lib/store";

export function WishlistForm({ eventId, token, initial }: { eventId: string; token: string; initial: Wishlist }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveWishlistAction, {});
  const [text, setText] = useState(initial.text);
  const [categories, setCategories] = useState(initial.categories);
  const [dirty, setDirty] = useState(false);

  const toggle = (id: string) => {
    setCategories((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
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
          rows={5}
          maxLength={500}
          placeholder="Por ejemplo: una bufanda azul, un libro de cocina, algo para el jardín. Talla M."
          value={text}
          onChange={(e) => { setText(e.target.value); setDirty(true); }}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-base text-gray-700">También puedes tocar algunas categorías (opcional):</legend>
        <div className="flex flex-wrap gap-2">
          {GIFT_CATEGORIES.map((c) => {
            const checked = categories.includes(c.id);
            return (
              <label
                key={c.id}
                className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 cursor-pointer text-base ${
                  checked ? "border-red-700 bg-red-50 font-semibold" : "border-gray-300 bg-white"
                }`}
              >
                <input
                  type="checkbox"
                  name="categories"
                  value={c.id}
                  checked={checked}
                  onChange={() => toggle(c.id)}
                  className="h-5 w-5 shrink-0 accent-red-700"
                />
                <span>
                  {c.emoji} {c.title}
                </span>
              </label>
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
