import { directionOf } from "../../lib/local-direction";

const MIRRORED: Record<string, string> = { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" };

/**
 * React Aria opens and closes a submenu with the arrow key that fits the language. In a part of the page that reads the
 * other way the submenu stands at the other side, so there this hands it the other arrow. Returns the clean-up.
 * @internal
 */
export function mirrorSubmenuKeys(list: HTMLElement, language: "ltr" | "rtl"): () => void {
  const sent = new WeakSet<Event>();
  const onKeyDown = (event: KeyboardEvent) => {
    const key = MIRRORED[event.key];
    if (!key || sent.has(event) || !(event.target instanceof Element)) return;
    // Unknown, as in jsdom, counts as the direction of the language.
    const direction = directionOf(list);
    if (!direction || direction === language) return;
    // Only the keys of a submenu: on its own item, and inside it.
    if (!event.target.closest("[aria-haspopup]") && !list.closest("[data-trigger=SubmenuTrigger]")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const { altKey, ctrlKey, metaKey, shiftKey, repeat } = event;
    const mirrored = new KeyboardEvent("keydown", { key, code: key, altKey, ctrlKey, metaKey, shiftKey, repeat, bubbles: true, cancelable: true });
    sent.add(mirrored);
    event.target.dispatchEvent(mirrored);
  };
  list.addEventListener("keydown", onKeyDown, true);
  return () => list.removeEventListener("keydown", onKeyDown, true);
}
