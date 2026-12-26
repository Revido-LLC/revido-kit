import { hued } from "./ramp";
import type { Mode } from "./types";

/**
 * Colors for initials: eight hues spread evenly around the wheel, so two neighbors stay easy to tell apart. They belong to a person,
 * not to the brand or a status, so a theme's main colors do not change them.
 */
export const AVATAR_COLORS = ["red", "amber", "lime", "green", "cyan", "blue", "violet", "pink"] as const;
export type AvatarColorName = (typeof AVATAR_COLORS)[number];

const HUE: Record<AvatarColorName, number> = { red: 25, amber: 72, lime: 122, green: 160, cyan: 205, blue: 250, violet: 295, pink: 340 };

/** Lightness and chroma of the gradient's start (top left), its end (bottom right) and the initials. */
const SHADES = {
  light: { start: [0.945, 0.035], end: [0.895, 0.065], text: [0.42, 0.105] },
  dark: { start: [0.4, 0.07], end: [0.32, 0.065], text: [0.92, 0.045] },
} as const;

export interface AvatarShades { start: string; end: string; text: string }

export function avatarShades(name: AvatarColorName, mode: Mode): AvatarShades {
  const { start, end, text } = SHADES[mode];
  const shade = ([l, c]: readonly [number, number]) => hued(l, c, HUE[name]);
  return { start: shade(start), end: shade(end), text: shade(text) };
}

/** A color that is always the same for a name, on the server and in every browser (FNV-1a over the normalized name). */
export function avatarColorFor(name: string): AvatarColorName {
  let hash = 0x811c9dc5;
  for (const char of name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase()) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  }
  // The low bits of FNV-1a are weak on short words: fold the high half in.
  hash ^= hash >>> 16;
  return AVATAR_COLORS[(hash >>> 0) % AVATAR_COLORS.length]!;
}
