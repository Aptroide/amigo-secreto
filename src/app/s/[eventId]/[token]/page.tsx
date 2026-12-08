import type { Metadata } from "next";
import { Suspense } from "react";
import { revealAction } from "@/app/actions";
import { getParticipantView } from "@/lib/events";
import { formatDate, formatUsd } from "@/lib/format";
import { GIFT_CATEGORIES } from "@/lib/gift-categories";
import { getStore } from "@/lib/store";
import { WishlistForm } from "./wishlist-form";

export const metadata: Metadata = { title: "Tu sorteo · Amigo Invisible", robots: { index: false } };

export default function ParticipantPage({ params }: PageProps<"/s/[eventId]/[token]">) {
  return (
    <Suspense fallback={<p className="text-center text-xl">Cargando…</p>}>
      <Participant params={params} />
    </Suspense>
  );
}

async function Participant({ params }: Pick<PageProps<"/s/[eventId]/[token]">, "params">) {
  const { eventId, token } = await params;
  const view = await getParticipantView(getStore(), eventId, token);
  if (!view) {
    return <p className="card text-xl">😕 Este link no funciona. Pídele a quien organizó que te lo envíe de nuevo.</p>;
  }

  return (
    <>
      <header className="text-center flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold">¡Hola, {view.myName}! 👋</h1>
        <p className="text-xl">{view.eventName}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-6">
          <section className="card text-center flex flex-col gap-1">
            <p className="text-lg">Precio máximo del regalo</p>
            <p className="text-4xl font-extrabold">{formatUsd(view.budgetUsd)}</p>
            {view.date && <p className="text-lg">📅 {formatDate(view.date)}</p>}
          </section>

          {view.receiver ? (
            <section className="card border-4 border-red-700 text-center flex flex-col gap-3">
              <p className="text-xl">Le regalas a:</p>
              <p className="text-5xl font-extrabold text-red-700">{view.receiver.name}</p>
              <p>🤫 Es un secreto: no se lo cuentes a nadie.</p>
              <div className="text-left bg-amber-50 rounded-xl p-4">
                <p className="font-bold">📝 Lo que le gustaría a {view.receiver.name}:</p>
                {view.receiver.wishlist.categories.length > 0 && (
                  <ul className="flex flex-wrap gap-2 my-2">
                    {GIFT_CATEGORIES.filter((c) => view.receiver!.wishlist.categories.includes(c.id)).map((c) => (
                      <li key={c.id} className="rounded-full border-2 border-red-700 bg-white px-3 py-1 text-lg font-semibold">
                        {c.emoji} {c.title}
                      </li>
                    ))}
                  </ul>
                )}
                {view.receiver.wishlist.text && <p className="whitespace-pre-wrap">{view.receiver.wishlist.text}</p>}
                {!view.receiver.wishlist.text && view.receiver.wishlist.categories.length === 0 && (
                  <p>Todavía no eligió nada. Puedes volver a abrir este link más adelante para ver si agregó algo.</p>
                )}
              </div>
            </section>
          ) : (
            <form action={revealAction} className="card text-center flex flex-col gap-3">
              <input type="hidden" name="eventId" value={eventId} />
              <input type="hidden" name="token" value={token} />
              <p className="text-xl">Asegúrate de que nadie esté mirando tu pantalla 👀</p>
              <button type="submit" className="btn btn-primary text-2xl py-5">
                🎁 Ver a quién le regalo
              </button>
            </form>
          )}
        </div>

        <section className="card flex flex-col gap-3">
          <h2 className="text-2xl font-bold">🎀 Tu lista de deseos</h2>
          <p>Cuéntale a quien te regala qué te gusta. Solo lo ve esa persona.</p>
          <WishlistForm eventId={eventId} token={token} initial={view.myWishlist} />
        </section>
      </div>

      {view.receiver && (
        <section className="card flex flex-col gap-3">
          <h2 className="text-2xl font-bold">💡 Ideas de regalo</h2>
          <p>Algunas ideas para no pasarte de {formatUsd(view.budgetUsd)}:</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GIFT_CATEGORIES.map((c) => (
              <li key={c.id} className="rounded-xl border-2 border-gray-200 p-3">
                <p className="text-lg font-bold">
                  {c.emoji} {c.title}
                </p>
                <p>{c.examples}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

    </>
  );
}
