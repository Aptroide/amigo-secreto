import { CreateForm } from "./create-form";

export default function Home() {
  return (
    <>
      <header className="mx-auto max-w-3xl text-center flex flex-col gap-2">
        <h1 className="text-5xl font-extrabold">🎄 Amigo Invisible 🎁</h1>
        <p className="text-lg">
          Arma el sorteo de la familia en un minuto. Nadie necesita registrarse: cada persona recibe su
          propio link por WhatsApp y ahí ve a quién le regala.
        </p>
      </header>
      <CreateForm />
    </>
  );
}
