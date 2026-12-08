"use client";

import { useActionState, useState } from "react";
import { saveWishlistAction, type FormState } from "@/app/actions";

export function WishlistForm({ eventId, token, initial }: { eventId: string; token: string; initial: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveWishlistAction, {});
  const [text, setText] = useState(initial);
  const [dirty, setDirty] = useState(false);

  return (
    <form action={(fd) => { setDirty(false); formAction(fd); }} className="flex flex-col gap-3">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="token" value={token} />
      <textarea
        name="wishlist"
        rows={4}
        maxLength={500}
        placeholder="Por ejemplo: me gustan las plantas y el chocolate. Talle M."
        value={text}
        onChange={(e) => { setText(e.target.value); setDirty(true); }}
      />
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Guardando…" : "💾 Guardar mi lista"}
      </button>
      {state.saved && !dirty && !pending && <p role="status" className="font-semibold text-green-800">✅ ¡Guardado!</p>}
      {state.error && <p role="alert" className="font-semibold text-red-800">⚠️ {state.error}</p>}
    </form>
  );
}
