import {clampToSrgb, defineTokens, revidoTheme, scaleEntries, type Mode, type ThemeInput} from '@revido/kit/tokens';
import {DEFAULT_STATE, MAIN_COLORS, serializePlayground, type Look} from '../playground/model';
import {oklchToHex} from '../playground/readability';

/** A part of an app and the role that colors it: what a person sees, and what a developer writes. */
export interface Use {what: string; role: string}
export interface Shade {
  /** `brand-500`: the CSS variable without its dashes, and the end of a Tailwind class. */
  name: string;
  step: number;
  hex: string;
  /** The color itself, which the other shades are made around. The grays have none, because only the tint of theirs counts. */
  yours: boolean;
  uses: Record<Mode, readonly Use[]>;
}
export interface Scale {
  /** Its place in `createTheme()`, such as `colors.brand`. */
  path: string;
  label: string;
  /** Whether the color is somebody's choice, or still the Kit's own. */
  chosen: boolean;
  shades: readonly Shade[];
}

/** What people see of a role. Others are parts of these, or old names for them. */
const WHAT: Record<string, string> = {
  primary: 'Primary buttons, switches and selection', 'primary-text': 'Links and brand text', 'primary-text-hover': 'Links under the pointer', ring: 'Focus ring',
  'primary-foreground': 'Text on brand buttons', 'input-active': 'Line of a pressed field', 'chat-outgoing': 'Sent messages', 'background-brand': 'Brand panels',
  'background': 'Page', 'background-canvas': 'App shell behind the page', 'background-raised': 'Cards', 'background-control': 'Fields',
  'background-input-subtle': 'Quiet fields', 'background-sunken': 'Table headers and code', 'background-dialog': 'Dialogs and drawers', popover: 'Menus and popovers',
  sidebar: 'Sidebar', 'sidebar-foreground': 'Text in the sidebar', secondary: 'Secondary buttons', 'secondary-hover': 'Secondary buttons under the pointer', muted: 'Chips and tracks',
  foreground: 'Text and icons', 'foreground-secondary': 'Secondary text', 'foreground-tertiary': 'Quiet text, such as times', 'foreground-quaternary': 'Disabled text',
  'border-graphic': 'Lines that carry meaning', 'chat-incoming': 'Received messages', 'chat-success': 'Sent and confirmed messages',
  destructive: 'Error text and delete buttons', success: 'Success text and icons', warning: 'Warning text and icons', info: 'Info text and icons',
  'destructive-foreground': 'Text on delete buttons', 'success-foreground': 'Text on a success fill', 'warning-foreground': 'Text on a warning fill', 'info-foreground': 'Text on an info fill',
  'chart-1': 'Charts, series 1', 'chart-2': 'Charts, series 2', 'chart-3': 'Charts, series 3', 'chart-4': 'Charts, series 4', 'chart-5': 'Charts, series 5',
};
const LABELS = {brand: 'Brand', gray: 'Grays', success: 'Success', warning: 'Warning', error: 'Error', info: 'Info'} as const;

export function hexOf(css: string): string {
  const [l, c, h] = clampToSrgb(css).slice('oklch('.length, -1).split(' ').map(Number) as [number, number, number];
  return oklchToHex({l, c, h})!;
}

/** Which roles take their color from each shade. A role that follows another one takes the shade of that one. */
function usesIn(theme: ThemeInput, mode: Mode): Map<string, Use[]> {
  const tokens = new Map(defineTokens(theme).map(token => [token.name, token]));
  const uses = new Map<string, Use[]>();
  for (const role of Object.keys(WHAT)) {
    let at: string | undefined = role;
    while (at && tokens.has(at)) at = tokens.get(at)!.ref?.[mode];
    if (at) uses.set(at, [...uses.get(at) ?? [], {what: WHAT[role]!, role}]);
  }
  return uses;
}

/** Every shade the Kit makes from a theme's main colors, in the order an app chooses them. */
export function scalesOf(theme: ThemeInput): Scale[] {
  const uses = {light: usesIn(theme, 'light'), dark: usesIn(theme, 'dark')};
  const entries = scaleEntries(theme);
  return MAIN_COLORS.map(({path}) => {
    const family = path.slice('colors.'.length) as keyof typeof LABELS;
    const own = theme.colors[family];
    return {path, label: LABELS[family], chosen: JSON.stringify(own) !== JSON.stringify(revidoTheme.colors[family]), shades: entries.filter(({name}) => name.startsWith(`${family}-`)).map(({name, value}) => {
      const step = Number(name.slice(family.length + 1));
      const yours = family !== 'gray' && step === 500;
      return {
        name, step, yours,
        // Exactly what was chosen, without the rounding on the way there and back.
        hex: yours && typeof own === 'string' ? own.toUpperCase() : hexOf(value),
        uses: {light: uses.light.get(name) ?? [], dark: uses.dark.get(name) ?? []},
      };
    })};
  });
}

/** The shade a role has in one mode, such as `brand-500`, or undefined when the Kit mixes it. */
export const shadeOf = (scales: readonly Scale[], role: string, mode: Mode): Shade | undefined =>
  scales.flatMap(scale => scale.shades).find(shade => shade.uses[mode].some(use => use.role === role));
export const whatIs = (role: string) => WHAT[role]!;

/** A look as the end of an address. The theme editor and the Colors page read the same one, so a link moves between them. */
export const lookSearch = (look: Look) => serializePlayground({...DEFAULT_STATE, look});
