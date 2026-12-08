"use client";

import { useActionState, useState } from "react";
import { createEventAction, type FormState } from "./actions";

export function CreateForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(createEventAction, {});
  // Controlled fields so nothing is lost when the server returns an error.
  const [name, setName] = useState("Navidad en familia");
  const [budgetUsd, setBudgetUsd] = useState("");
  const [date, setDate] = useState("");
  const [names, setNames] = useState(["", "", ""]);
  // Exclusions point at rows of `names` (index, -1 = not chosen), so renaming a person keeps their pair.
  const [exclusions, setExclusions] = useState<[number, number][]>([]);

  const filledRows = names.map((n, i) => ({ i, name: n.trim() })).filter((r) => r.name);
  const setNameAt = (i: number, value: string) => setNames(names.map((n, j) => (j === i ? value : n)));
  const removeNameAt = (i: number) => {
    setNames(names.filter((_, j) => j !== i));
    const shift = (k: number) => (k > i ? k - 1 : k);
    setExclusions(exclusions.filter(([a, b]) => a !== i && b !== i).map(([a, b]) => [shift(a), shift(b)]));
  };
  const setExclusionAt = (i: number, side: 0 | 1, value: number) =>
    setExclusions(exclusions.map((pair, j) => (j === i ? (side === 0 ? [value, pair[1]] : [pair[0], value]) : pair)));
  const nameAt = (k: number) => (k >= 0 ? (names[k] ?? "").trim() : "");

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <section className="card flex flex-col gap-4">
          <h2 className="text-2xl font-bold">1. El intercambio</h2>
          <label className="flex flex-col gap-1">
            <span className="font-semibold">Nombre del intercambio</span>
            <input name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-semibold">Precio máximo del regalo (en dólares)</span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold">$</span>
              <input
                name="budgetUsd"
                inputMode="decimal"
                placeholder="Por ejemplo: 30"
                value={budgetUsd}
                onChange={(e) => setBudgetUsd(e.target.value)}
                required
              />
            </div>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-semibold">Fecha del intercambio (opcional)</span>
            <input type="date" name="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
        </section>

        <section className="card flex flex-col gap-4">
          <h2 className="text-2xl font-bold">2. ¿Quiénes participan?</h2>
          <p>Escribe el nombre de cada persona, incluido tú. Mínimo 3.</p>
          {names.map((n, i) => (
            <div key={i} className="flex gap-2 items-center">
              <span className="w-8 text-right font-bold">{i + 1}.</span>
              <input
                name="names"
                aria-label={`Persona ${i + 1}`}
                placeholder="Nombre"
                value={n}
                maxLength={40}
                onChange={(e) => setNameAt(i, e.target.value)}
              />
              {names.length > 3 && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  aria-label={`Quitar persona ${i + 1}`}
                  onClick={() => removeNameAt(i)}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {names.length < 50 && (
            <button type="button" className="btn btn-secondary" onClick={() => setNames([...names, ""])}>
              ➕ Agregar otra persona
            </button>
          )}
        </section>
      </div>

      <section className="card flex flex-col gap-4">
        <h2 className="text-2xl font-bold">3. Parejas que no se pueden tocar (opcional)</h2>
        <p>Si dos personas no deberían regalarse entre sí (por ejemplo, una pareja), márcalas aquí.</p>
        {exclusions.map(([a, b], i) => (
          <div key={i} className="flex flex-wrap gap-2 items-center">
            <input type="hidden" name="excludedA" value={nameAt(a)} />
            <input type="hidden" name="excludedB" value={nameAt(b)} />
            <select
              aria-label="Primera persona de la pareja"
              value={nameAt(a) ? a : -1}
              onChange={(e) => setExclusionAt(i, 0, Number(e.target.value))}
              className="flex-1"
            >
              <option value={-1}>Elige una persona</option>
              {filledRows.map((r) => (
                <option key={r.i} value={r.i}>{r.name}</option>
              ))}
            </select>
            <span className="font-bold">y</span>
            <select
              aria-label="Segunda persona de la pareja"
              value={nameAt(b) ? b : -1}
              onChange={(e) => setExclusionAt(i, 1, Number(e.target.value))}
              className="flex-1"
            >
              <option value={-1}>Elige otra persona</option>
              {filledRows.filter((r) => r.i !== a).map((r) => (
                <option key={r.i} value={r.i}>{r.name}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-secondary"
              aria-label="Quitar esta pareja"
              onClick={() => setExclusions(exclusions.filter((_, j) => j !== i))}
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-secondary"
          disabled={filledRows.length < 2}
          onClick={() => setExclusions([...exclusions, [-1, -1]])}
        >
          ➕ Agregar pareja
        </button>
      </section>

      {state.error && (
        <p role="alert" className="card border-2 border-red-700 text-red-800 font-semibold">
          ⚠️ {state.error}
        </p>
      )}

      <button type="submit" className="btn btn-primary text-2xl py-4 w-full lg:w-auto lg:self-center lg:px-20" disabled={pending}>
        {pending ? "Sorteando…" : "🎲 Hacer el sorteo"}
      </button>
    </form>
  );
}
