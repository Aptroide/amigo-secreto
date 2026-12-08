import type { Metadata } from "next";
import { Suspense } from "react";
import { getOrganizerView } from "@/lib/events";
import { formatDate, formatUsd } from "@/lib/format";
import { getStore } from "@/lib/store";
import { CopyButton, ShareButtons } from "./share-buttons";

export const metadata: Metadata = { title: "Organizador · Amigo Invisible", robots: { index: false } };

export default function OrganizerPage({ params }: PageProps<"/o/[eventId]/[token]">) {
  return (
    <Suspense fallback={<p className="text-center text-xl">Cargando…</p>}>
      <Organizer params={params} />
    </Suspense>
  );
}

async function Organizer({ params }: Pick<PageProps<"/o/[eventId]/[token]">, "params">) {
  const { eventId, token } = await params;
  const view = await getOrganizerView(getStore(), eventId, token);
  if (!view) {
    return <p className="card text-xl">😕 Este link no funciona. Revisa que esté completo.</p>;
  }
  const seenCount = view.participants.filter((p) => p.seen).length;

  return (
    <>
      <header className="text-center flex flex-col gap-1">
        <h1 className="text-4xl font-extrabold">🎄 ¡Sorteo listo! 🎉</h1>
        <p className="text-xl font-semibold">{view.eventName}</p>
        <p>
          Precio máximo: <strong>{formatUsd(view.budgetUsd)}</strong>
          {view.date && <> · {formatDate(view.date)}</>}
        </p>
      </header>

      <section className="card border-2 border-amber-500 flex flex-col gap-3">
        <h2 className="text-xl font-bold">⭐ Guarda este link</h2>
        <p>
          Es tu página de organizador y la única forma de volver aquí. Aquí no se ve quién le regala a quién,
          así que tú también participas sin saber nada.
        </p>
        <p>
          🔒 <strong>No lo compartas con nadie:</strong> desde aquí se pueden abrir los links de todos.
        </p>
        <div className="flex flex-col md:items-center">
          <CopyButton path={`/o/${eventId}/${token}`} label="📋 Copiar mi link de organizador" />
        </div>
      </section>

      <section className="card flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Envíale a cada persona su link</h2>
        <p>
          Cada link es personal. <strong>No abras los links de los demás</strong>, porque vas a ver a quién le
          regalan.
        </p>
        <p className="font-semibold">
          Ya vieron su sorteo: {seenCount} de {view.participants.length}
        </p>
        <ul className="grid gap-4 md:grid-cols-2">
          {view.participants.map((p) => (
            <li key={p.id} className="flex flex-col gap-2 rounded-xl border-2 border-gray-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xl font-bold">{p.name}</span>
                <span>{p.seen ? "✅ Ya lo vio" : "⏳ Todavía no lo vio"}</span>
              </div>
              {p.hasWishlist && <span>📝 Escribió su lista de deseos</span>}
              <ShareButtons path={`/s/${eventId}/${p.token}`} name={p.name} eventName={view.eventName} />
            </li>
          ))}
        </ul>
        <a href={`/o/${eventId}/${token}`} className="btn btn-secondary md:self-center md:px-12">
          🔄 Actualizar
        </a>
      </section>
    </>
  );
}
