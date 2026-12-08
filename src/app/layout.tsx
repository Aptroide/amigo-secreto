import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amigo Invisible 🎁",
  description: "Sorteo de amigo invisible para la familia, fácil y sin registrarse.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">{children}</main>
      </body>
    </html>
  );
}
