/**
 * @revido-llc/kit — Revido Kit components and providers.
 *
 * Tokens/theming: "@revido-llc/kit/tokens". Next.js adapter: "@revido-llc/kit/next".
 * CSS: import "@revido-llc/kit/css/tokens.css" and "@revido-llc/kit/css/theme.css"
 * after `@import "tailwindcss"` and `@plugin "tailwindcss-react-aria-components"`
 * in the app's global stylesheet, and add the Kit to Tailwind's `@source`.
 *
 * Every component has a co-located `*.examples.tsx` — the /design hub and the
 * generated docs (llms.txt) are built from them.
 */
export { cn } from "./lib/cn";
export { Slot } from "./lib/slot";
export { KitProvider, type KitProviderProps } from "./providers/kit-provider";
export { springs, type SpringName } from "./motion";

export * from "./components";
