import {CATEGORIES, MAIN_COLORS, PILL, sameLook, valueOf, withValue, type Look} from './model';

/** One of a few big choices. It fills in ordinary theme values; nothing else is stored. */
export interface Choice {id: string; label: string; look: Look}

/** Places to start from. There is no soft or sharp kit behind them. */
export const STARTING_POINTS = [
  {id: 'kit', label: 'Kit', look: {}},
  {id: 'soft', label: 'Soft', look: {'radius.button': 12, 'radius.badge': 6, 'shadow.card': 0, 'shadow.hover': 0, 'shadow.button': 0, 'shadow.control': 0, 'border.strong': 0.6, 'surface.page.light': '0'}},
  {id: 'sharp', label: 'Sharp', look: {'radius.button': 2, 'radius.badge': 2, 'radius.control': 2, 'radius.card': 2, 'radius.dialog': 4, 'radius.composer': 4, 'shadow.card': 0, 'shadow.button': 0, 'shadow.control': 0, 'border.default': 1.6, 'border.input': 1.8}},
  {id: 'sheet', label: 'Sheet', look: {'radius.button': 11, 'frame.inset': 8, 'sidebar.current': 'raised', 'surface.page.light': '0', 'surface.page.dark': '925', 'surface.canvas.light': '100', 'avatar.color': 'auto', 'colors.gray': '#7A818D'}},
] as const satisfies readonly Choice[];

/** Yours, not a style: a new starting point keeps these unless it brings its own. */
const OWN = [...MAIN_COLORS.map(color => color.path), CATEGORIES, 'font.sans'];

/** Starts from a point and keeps the brand color, the other colors and the font that are already chosen. */
export function startFrom(point: Choice, look: Look): Look {
  const kept = OWN.filter(path => look[path] !== undefined && (path !== 'colors.gray' || !isPointGray(look[path])));
  return {...Object.fromEntries(kept.map(path => [path, look[path]!])), ...point.look};
}
const isPointGray = (gray: unknown) => STARTING_POINTS.some(point => (point.look as Look)['colors.gray'] === gray);

/** The starting point a look still is, apart from its own colors and font. */
export const startingPointOf = (look: Look) => STARTING_POINTS.find(point => sameLook(startFrom(point, look), look))?.id;

const corners = (button: number, badge: number, control: number, card: number, dialog: number, composer: number, bubble: number): Look =>
  ({'radius.button': button, 'radius.badge': badge, 'radius.control': control, 'radius.card': card, 'radius.dialog': dialog, 'radius.composer': composer, 'chat.radius': bubble});

/** `corner` is the drawing on the tile, in px. */
export const CORNERS = [
  {id: 'square', label: 'Square', corner: 0, look: corners(0, 0, 0, 0, 0, 0, 0)},
  {id: 'small', label: 'Small', corner: 5, look: corners(5, 4, 4, 6, 8, 8, 10)},
  {id: 'round', label: 'Round', corner: 9, look: corners(8, PILL, 8, 12, 16, 18, 20)},
  {id: 'pill', label: 'Pill', corner: 18, look: corners(PILL, PILL, 6, 8, 10, 18, 20)},
] as const;

/** Buttons are what people see first, so they decide which tile is lit. */
export function cornersOf(look: Look): string {
  const button = Number(valueOf(look, 'radius.button'));
  return button <= 3 ? 'square' : button <= 7 ? 'small' : button <= 16 ? 'round' : 'pill';
}

export const DEPTHS = [
  {id: 'flat', label: 'Flat', look: {'shadow.card': 0, 'shadow.hover': 0, 'shadow.button': 0, 'shadow.control': 0}},
  {id: 'soft', label: 'Soft', look: {'shadow.card': 1, 'shadow.hover': 1, 'shadow.button': 1, 'shadow.control': 1}},
  {id: 'lifted', label: 'Lifted', look: {'shadow.card': 1.8, 'shadow.hover': 1.4, 'shadow.button': 1.5, 'shadow.control': 1.5}},
] as const satisfies readonly Choice[];

export function depthOf(look: Look): string {
  const [card, button] = ['shadow.card', 'shadow.button'].map(path => Number(valueOf(look, path)));
  return card! >= 1.4 ? 'lifted' : card! < 0.3 && button! < 0.5 ? 'flat' : 'soft';
}

/** Applies a big choice on top of a look. A value that equals the Kit's own is left out again. */
export const applyChoice = (look: Look, choice: {look: Look}): Look =>
  Object.entries(choice.look).reduce((next, [path, value]) => withValue(next, path, value), look);

export const BRANDS = [['Cobalt', '#4460E6'], ['Teal', '#0F766E'], ['Rust', '#AA4825'], ['Violet', '#5749CC'], ['Raspberry', '#BE2363'], ['Black', '#1C1A18']].map(([label, color]) => ({label: label!, color: color!}));

/** Only the tint counts: the Kit makes every gray step from it. The first one is the Kit's own. */
export const GRAYS = [
  {id: 'warm', label: 'Warm', color: '#83807B'},
  {id: 'neutral', label: 'Neutral', color: '#808080'},
  {id: 'cool', label: 'Cool', color: '#7A818D'},
  {id: 'green', label: 'Green', color: '#768680'},
  {id: 'mauve', label: 'Mauve', color: '#8A7F86'},
] as const;

/** Sets a main color, or takes it back out when it is the Kit's own. */
export function withColor(look: Look, path: string, hex: string): Look {
  const base = MAIN_COLORS.find(color => color.path === path)?.base;
  return withValue(look, path, hex.toUpperCase() === base ? undefined : hex.toUpperCase());
}
export const colorOf = (look: Look, path: string) => String(look[path] ?? MAIN_COLORS.find(color => color.path === path)?.base);
