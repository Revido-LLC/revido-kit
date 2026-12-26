/** The fonts on offer. This site hosts them itself; an app adds the one it uses from the same open-source package. */
export interface EditorFont {id: string; label: string; /** `null` for the font that comes with the Kit. */ family: string | null; note?: string}

export const FONTS = [
  {id: 'inter', label: 'Inter', family: null},
  {id: 'geist', label: 'Geist', family: 'Geist Variable'},
  {id: 'dm-sans', label: 'DM Sans', family: 'DM Sans Variable'},
  {id: 'figtree', label: 'Figtree', family: 'Figtree Variable'},
  {id: 'plus-jakarta-sans', label: 'Plus Jakarta Sans', family: 'Plus Jakarta Sans Variable'},
  {id: 'manrope', label: 'Manrope', family: 'Manrope Variable'},
  {id: 'instrument-sans', label: 'Instrument Sans', family: 'Instrument Sans Variable'},
  {id: 'ibm-plex-sans', label: 'IBM Plex Sans', family: 'IBM Plex Sans Variable'},
  {id: 'atkinson-hyperlegible-next', label: 'Atkinson Hyperlegible', family: 'Atkinson Hyperlegible Next Variable', note: 'Made for low vision'},
] as const satisfies readonly EditorFont[];

export const FONT_IDS: readonly string[] = FONTS.map(font => font.id);
export const fontById = (id: unknown): EditorFont | undefined => FONTS.find(font => font.id === id);

/** The `font` part of a theme. Only Inter has the Kit's letter shapes, so other fonts switch those off. */
export function fontTheme(id: unknown): {sans?: string; features?: string} {
  const family = fontById(id)?.family;
  return family ? {sans: `"${family}", ui-sans-serif, system-ui, sans-serif`, features: 'normal'} : {};
}

/** The package an app installs and imports once, or null when the Kit already has the font. */
export const fontPackage = (id: unknown): string | null => fontById(id)?.family ? `@fontsource-variable/${String(id)}` : null;

/** Which font a pasted `font.sans` means: the first family in it that is on offer. */
export function fontFromStack(stack: string): string | undefined {
  const families = stack.split(',').map(family => family.trim().replace(/^["']|["']$/g, '').replace(/ Variable$/i, '').toLowerCase());
  return FONTS.find(font => families[0] === (font.family ?? font.label).replace(/ Variable$/, '').toLowerCase() || families[0] === font.label.toLowerCase())?.id;
}
