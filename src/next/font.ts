import localFont from "next/font/local";

/**
 * Inter 4.1 for Next.js apps, self-hosted from the Kit (rsms/inter, SIL OFL
 * 1.1 — fonts/LICENSE.txt): preloaded, `display: swap`, with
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
export const revidoFont = localFont({
  src: [
    { path: "../../fonts/InterVariable.woff2", weight: "100 900", style: "normal" },
    { path: "../../fonts/InterVariable-Italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: "Arial",
  // Sized in styles/base.css, for devices without a font named Arial.
  fallback: ["Inter Fallback", "Inter Fallback Roboto"],
});
