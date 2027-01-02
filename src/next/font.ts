import localFont from "next/font/local";

// Each call keeps its own name: Next.js calls the family after the constant, and reads this file without running it.
const revidoFont = localFont({
  src: [{ path: "../../fonts/InterVariable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: "Arial",
  // Sized in styles/base.css, for devices without a font named Arial.
  fallback: ["Inter Fallback", "Inter Fallback Roboto"],
});

// The italic of the same family. A call of its own, because `preload` counts for every file of a call.
const revidoFontItalic = localFont({
  src: [{ path: "../../fonts/InterVariable-Italic.woff2", weight: "100 900", style: "italic" }],
  declarations: [{ prop: "font-family", value: "revidoFont" }],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

/**
 * Inter 4.1 for Next.js apps, self-hosted from the Kit (rsms/inter, SIL OFL
 * 1.1 — fonts/LICENSE.txt): the upright preloaded, the italic loaded once a page uses it, `display: swap`, with
 * size-adjusted fallback metrics so text doesn't jump when it loads. Sets
 * `--font-inter`, which the Kit's `--font-sans` reads.
 *
 *   import { revidoFont } from "@revido/kit/next/font";
 *   <html className={revidoFont.variable}>
 *
 * Its own entry on purpose — NOT re-exported from `@revido/kit/next`, which is
 * a "use client" module: there a server layout would receive a client
 * reference instead of the font object, and `.variable` would be undefined.
 * Works from node_modules without `transpilePackages` (Next applies the font
 * transform to package code; the consumer smoke test builds without it).
 */
const inter = ([revidoFont, revidoFontItalic] as const)[0]; // Names the italic too, or a bundler leaves its CSS out.
export { inter as revidoFont };
