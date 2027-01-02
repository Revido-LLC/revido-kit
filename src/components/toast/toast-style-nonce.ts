import { getNonce } from "react-aria/private/utils/getNonce";

/**
 * Sonner adds its `<style>` while it loads and gives it no nonce, so a Content-Security-Policy without `unsafe-inline`
 * refuses it. This gives the refused one the nonce of the page and puts it back, which makes the browser look again.
 * The nonce is the one React Aria uses for its own styles (`<meta property="csp-nonce">`), else that of the page's
 * scripts, as for the map.
 */
export function allowToastStyles() {
  const nonce = getNonce(document) ?? document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
  if (!nonce) return;
  for (const style of document.head.querySelectorAll("style")) {
    // A style the browser accepted has a sheet.
    if (style.sheet || !style.textContent?.includes("[data-sonner-toaster]")) continue;
    const next = style.nextSibling;
    style.remove();
    style.nonce = nonce;
    document.head.insertBefore(style, next);
  }
}
