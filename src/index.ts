/**
 * @revido/kit — Revido Kit components and providers.
 *
 * Tokens/theming: "@revido/kit/tokens". Next.js adapter: "@revido/kit/next".
 * CSS: `@import "tailwindcss"; @import "@revido/kit/css";` in the app's
 * global stylesheet (tokens, theme, plugins and source scanning included).
 * Fonts: `revidoFont` from "@revido/kit/next/font", or
 * "@revido/kit/css/fonts.css" outside Next.js. Full setup: README.md.
 *
 * Every component has a co-located `*.examples.tsx` — the /design hub and the
 * generated docs (llms.txt) are built from them.
 */
export { cn, cvaMerged } from "./lib/cn";
export { ariaAttr } from "./lib/aria-attr";
export { createKitContext } from "./lib/create-kit-context";
export { createStyleContext } from "./lib/create-style-context";
export { stableHash } from "./lib/stable-hash";
export { formatPriorityLabel } from "./lib/format-priority-label";
export { Slot } from "./lib/slot";
export type { CountryNames } from "./lib/country-names";
export type { NumberSeparators } from "./lib/number-text";
export { useDraftSync } from "./hooks/use-draft-sync";
export { useControllableState, type UseControllableStateOptions } from "./hooks/use-controllable-state";
export { useDisclosure, type UseDisclosureOptions, type UseDisclosureReturn } from "./hooks/use-disclosure";
export { useDebouncedState, type UseDebouncedStateOptions, type UseDebouncedStateControls } from "./hooks/use-debounced-state";
export { useClipboard, type UseClipboardOptions, type UseClipboardReturn } from "./lib/use-clipboard";
export { createDraftSync, isRetryableDraftError, type DraftSnapshot, type DraftSyncContext, type DraftSyncOptions, type DraftSyncState, type DraftSyncStatus, type DraftSyncController } from "./lib/draft-sync";
export { KitProvider, type KitProviderProps } from "./providers/kit-provider";
export { KitThemeScope, type KitThemeScopeProps } from "./providers/kit-theme-scope";
export { KitViewportScope, type KitViewportScopeProps } from "./providers/kit-viewport-scope";
export { OverlayHost } from "./providers/overlay-host";
export { springs, type SpringName } from "./motion";

export * from "./components";

export { kitMessageKeys, createKitMessageFormatter, type KitMessageKey, type KitMessageValues, type KitMessages, type KitMessageFormatter } from "./lib/messages";
