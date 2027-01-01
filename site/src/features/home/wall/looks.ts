import {applyChoice, GRAYS, withColor} from '../../playground/choices';
import {FONTS} from '../../playground/fonts';
import {PILL, withValue, type Look} from '../../playground/model';

/** What the bar above the wall can change. Every part becomes ordinary `createTheme()` values. */
export interface WallLook {brand: string; gray: string; corners: string; font: string; density: string}

export const BRANDS = [
  {label: 'Cobalt', color: '#4460E6'},
  {label: 'Violet', color: '#7447E0'},
  {label: 'Rust', color: '#CF4225'},
  {label: 'Honey', color: '#F5B82E'},
  {label: 'Lime', color: '#B9E43C'},
  {label: 'Forest', color: '#12715B'},
  {label: 'Black', color: '#1C1A18'},
] as const;

const corners = (button: number, badge: number, control: number, card: number, dialog: number, composer: number, bubble: number): Look =>
  ({'radius.button': button, 'radius.badge': badge, 'radius.control': control, 'radius.card': card, 'radius.dialog': dialog, 'radius.composer': composer, 'chat.radius': bubble});

/** `drawn` is the corner on the button that chooses it, in px. */
export const CORNERS = [
  {id: 'square', label: 'Square corners', drawn: 0, look: corners(0, 0, 0, 0, 0, 0, 0)},
  {id: 'small', label: 'Small corners', drawn: 4, look: corners(6, 5, 5, 8, 10, 10, 10)},
  {id: 'round', label: 'Round corners', drawn: 7, look: corners(10, PILL, 10, 16, 20, 20, 18)},
  {id: 'full', label: 'Full corners', drawn: 12, look: corners(PILL, PILL, 14, 24, 28, 28, 22)},
] as const;
export const DENSITIES = [{id: 'compact', label: 'Compact'}, {id: 'balanced', label: 'Balanced'}, {id: 'comfortable', label: 'Roomy'}] as const;
export {FONTS, GRAYS};

/** Looks that go well together, for the button that tries another one. The first is how the wall starts. */
export const SAMPLES: readonly [WallLook, ...WallLook[]] = [
  {brand: '#CF4225', gray: 'warm', corners: 'full', font: 'plus-jakarta-sans', density: 'balanced'},
  {brand: '#12715B', gray: 'green', corners: 'full', font: 'figtree', density: 'comfortable'},
  {brand: '#F5B82E', gray: 'warm', corners: 'square', font: 'ibm-plex-sans', density: 'compact'},
  {brand: '#7447E0', gray: 'mauve', corners: 'round', font: 'dm-sans', density: 'balanced'},
  {brand: '#4460E6', gray: 'cool', corners: 'small', font: 'geist', density: 'compact'},
  {brand: '#BE2363', gray: 'mauve', corners: 'round', font: 'instrument-sans', density: 'balanced'},
  {brand: '#1C1A18', gray: 'neutral', corners: 'small', font: 'inter', density: 'balanced'},
];

/** The sample after the one on screen. A look of your own starts again at the first. */
export function nextSample(look: WallLook): WallLook {
  const at = SAMPLES.findIndex(sample => Object.entries(sample).every(([key, value]) => look[key as keyof WallLook] === value));
  return SAMPLES[(at + 1) % SAMPLES.length]!;
}

/** The choices as theme values, with the names the theme editor and `createTheme()` use. */
export function themeValuesOf({brand, gray, corners: corner, font, density}: WallLook): Look {
  let look = withColor({}, 'colors.brand', brand);
  look = withColor(look, 'colors.gray', GRAYS.find(({id}) => id === gray)!.color);
  look = applyChoice(look, CORNERS.find(({id}) => id === corner)!);
  look = withValue(look, 'font.sans', font);
  look = withValue(look, 'density', density);
  return withValue(look, 'avatar.color', 'auto');
}
