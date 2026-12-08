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

// Illustrated stickers (public/stickers) scattered along both sides. `wide` ones only show on large screens.
const STICKERS = [
  { src: "candy-cane", left: "2%", top: "12%", size: 90, rotate: -14 },
  { src: "ornament", left: "91%", top: "9%", size: 84, rotate: 10 },
  { src: "gingerbread", left: "3%", top: "44%", size: 96, rotate: 8, wide: true },
  { src: "holly", left: "90%", top: "36%", size: 92, rotate: -8, wide: true },
  { src: "gift", left: "4%", top: "76%", size: 88, rotate: -6 },
  { src: "star", left: "92%", top: "64%", size: 72, rotate: 14, wide: true },
  { src: "lollipop", left: "89%", top: "86%", size: 84, rotate: 12 },
  { src: "bell", left: "7%", top: "28%", size: 64, rotate: 16, wide: true },
  { src: "stocking", left: "86%", top: "22%", size: 70, rotate: -12, wide: true },
  { src: "tree", left: "8%", top: "60%", size: 74, rotate: -4, wide: true },
  { src: "snowflake", left: "85%", top: "50%", size: 58, rotate: 20, wide: true },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <div className="garland" aria-hidden="true">
          {BULBS.map((i) => (
            <span key={i} />
          ))}
        </div>
        <div className="stickers" aria-hidden="true">
          {STICKERS.map((st) => (
            // eslint-disable-next-line @next/next/no-img-element -- decorative static SVGs, no optimization needed
            <img
              key={st.src}
              src={`/stickers/${st.src}.svg`}
              alt=""
              className={st.wide ? "sticker-wide" : undefined}
              style={{ left: st.left, top: st.top, width: st.size, "--r": `${st.rotate}deg` } as React.CSSProperties}
            />
          ))}
        </div>
        <div className="snow" aria-hidden="true">
          {SNOWFLAKES.map((style, i) => (
            <span key={i} style={style}>
              ❄
            </span>
          ))}
        </div>
        <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">{children}</main>
      </body>
    </html>
  );
}
