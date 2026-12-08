import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amigo Invisible 🎁",
  description: "Sorteo de amigo invisible para la familia, fácil y sin registrarse.",
};

const BULBS = Array.from({ length: 28 }, (_, i) => i);

// Deterministic positions (no Math.random during render): spread across the width with varied speed and size.
const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  animationDuration: `${10 + ((i * 7) % 9)}s`,
  animationDelay: `-${(i * 1.7) % 12}s`,
  fontSize: `${0.7 + (i % 4) * 0.25}rem`,
}));

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <div className="garland" aria-hidden="true">
          {BULBS.map((i) => (
            <span key={i} />
          ))}
        </div>
        <div className="snow" aria-hidden="true">
          {SNOWFLAKES.map((style, i) => (
            <span key={i} style={style}>
              ❄
            </span>
          ))}
        </div>
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">{children}</main>
      </body>
    </html>
  );
}
