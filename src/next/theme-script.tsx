export type ThemeScriptProps = {
  /** Mode applied when localStorage holds nothing (or an unknown value). Default `"system"`. */
  defaultMode?: "light" | "dark" | "system";
  /** localStorage key shared with the app's mode toggle. Default `"revido-color-mode"`. */
  storageKey?: string;
  /** CSP nonce for the inline script, when the app uses a strict Content-Security-Policy. */
  nonce?: string;
};

const DEFAULT_STORAGE_KEY = "revido-color-mode";
const DEFAULT_MODE = "system";

/** A JSON string literal that cannot close the surrounding `<script>` element. */
function jsString(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * The pre-hydration IIFE: read the stored mode (localStorage may throw when
 * cookies are blocked), fall back to `defaultMode`, resolve `"system"` through
 * `prefers-color-scheme`, then set the `dark`/`light` class and `color-scheme`
 * on `<html>` so the first paint is already in the right mode.
 */
export function getColorModeScript(options: Omit<ThemeScriptProps, "nonce"> = {}): string {
  const { defaultMode = DEFAULT_MODE, storageKey = DEFAULT_STORAGE_KEY } = options;
  return `(function(){var d=document.documentElement,m=${jsString(defaultMode)};try{var s=localStorage.getItem(${jsString(storageKey)});if(s==="light"||s==="dark"||s==="system")m=s}catch(e){}if(m==="system"){m=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}var k=m==="dark";d.classList.toggle("dark",k);d.classList.toggle("light",!k);d.style.colorScheme=k?"dark":"light"})();`;
}

/**
 * Inline script for the document head, before any stylesheet-dependent paint.
 * Render it once in the root layout:
 *
 *   <html suppressHydrationWarning>
 *     <head><ThemeScript /></head>
 *
 * Server-rendered by design (no hooks); pass the same `storageKey` the app's
 * mode toggle writes and the CSP `nonce` when one is required.
 */
export function ThemeScript({ defaultMode, storageKey, nonce }: ThemeScriptProps) {
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: getColorModeScript({ defaultMode, storageKey }) }}
    />
  );
}
