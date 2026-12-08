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
  // Big stickers first (painted underneath). Centered on the left/right edge of the cards (content column is
  // 1200px wide with 40px padding, so card edges sit at 50% ± 560px): half peeks out, half hides behind.
  { src: "ornament", anim: "drift", left: "calc(50% - 560px - 130px)", top: "46%", size: 260, rotate: -12, big: true },
  { src: "gift", anim: "drift", left: "calc(50% + 560px - 115px)", top: "24%", size: 230, rotate: 10, big: true },
  { src: "star", anim: "slowspin", left: "calc(50% + 560px - 120px)", top: "68%", size: 240, rotate: 8, big: true },
  { src: "candy-cane", anim: "sway", left: "2%", top: "12%", size: 90, rotate: -14 },
  { src: "ornament", anim: "float", left: "91%", top: "9%", size: 84, rotate: 10 },
  { src: "gingerbread", anim: "bounce", left: "3%", top: "44%", size: 96, rotate: 8, wide: true },
  { src: "holly", anim: "float", left: "90%", top: "36%", size: 92, rotate: -8, wide: true },
  { src: "gift", anim: "bounce", left: "4%", top: "76%", size: 88, rotate: -6 },
  { src: "star", anim: "spin", left: "92%", top: "64%", size: 72, rotate: 14, wide: true },
  { src: "lollipop", anim: "bounce", left: "89%", top: "86%", size: 84, rotate: 12 },
  { src: "bell", anim: "ring", left: "7%", top: "28%", size: 64, rotate: 16, wide: true },
  { src: "stocking", anim: "sway", left: "86%", top: "22%", size: 70, rotate: -12, wide: true },
  { src: "tree", anim: "dance", left: "8%", top: "60%", size: 74, rotate: -4, wide: true },
  { src: "snowflake", anim: "spin", left: "85%", top: "50%", size: 58, rotate: 20, wide: true },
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
              key={`${st.src}-${st.size}`}
              src={`/stickers/${st.src}.svg`}
              alt=""
              className={`sticker-${st.anim}${st.wide ? " sticker-wide" : ""}${st.big ? " sticker-big" : ""}`}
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
