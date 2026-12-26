import {CATEGORIES, MAIN_COLORS, PILL, VALUE_GROUPS, isChoice, valueOf, type Look, type Scope, type ThemeValue} from './model';
import {FONTS} from './fonts';

export const valueByPath = (path: string): ThemeValue | undefined => VALUE_GROUPS.flatMap(group => group.values).find(value => value.path === path);

/** Names that make sense on their own, outside the group a value is listed in. */
const FULL: Record<string, string> = {
  'radius.button': 'Button corners', 'radius.badge': 'Badge corners', 'radius.control': 'Field corners', 'radius.card': 'Card corners', 'radius.dialog': 'Dialog corners', 'radius.composer': 'Reply box corners',
  'shadow.card': 'Card depth', 'shadow.hover': 'Hover depth', 'shadow.button': 'Button depth',
  'border.subtle': 'Quiet lines', 'border.default': 'Lines', 'border.strong': 'Strong lines', 'border.input': 'Field lines',
  'frame.radius': 'Page corners',
  'chat.surface': 'Messages background', 'chat.incoming': 'Received messages', 'chat.outgoing': 'Sent messages', 'chat.border': 'Message lines', 'chat.radius': 'Message corners',
  'sidebar.surface': 'Sidebar background', 'sidebar.current': 'Current item', 'sidebar.marker': 'Current item marker',
  'surface.page.light': 'Page, light', 'surface.page.dark': 'Page, dark', 'surface.canvas.light': 'App shell, light', 'surface.canvas.dark': 'App shell, dark',
  'avatar.color': 'Initials', 'colors.gray': 'Grays', 'colors.success': 'Success color', 'colors.warning': 'Warning color', 'colors.error': 'Error color', 'colors.info': 'Info color', [CATEGORIES]: 'Category colors',
};
export const fullName = (path: string) => FULL[path] ?? valueByPath(path)?.label ?? MAIN_COLORS.find(color => color.path === path)?.label ?? path;

const PIXELS = new Set(['radius', 'frame', 'chat.radius', 'sidebar.marker']);
const isPixels = (path: string) => PIXELS.has(path) || PIXELS.has(path.split('.')[0]!);
const OPTIONS: Record<string, string> = {'0': 'White', comfortable: 'Roomy', 'brand-solid': 'Brand, solid', auto: 'Colors', uppercase: 'CAPITALS', sentence: 'Sentence'};
export const optionLabel = (option: string) => OPTIONS[option] ?? FONTS.find(font => font.id === option)?.label ?? option[0]!.toUpperCase() + option.slice(1);

/** One value as people read it: `8 px`, `Pill`, `0.6`, `Roomy`. */
export function valueText(path: string, value: string | number | undefined): string {
  const known = valueByPath(path);
  if (value === undefined) return 'Kit colors';
  if (!known) return String(value);
  if (isChoice(known)) return optionLabel(String(value));
  return Number(value) >= PILL ? 'Pill' : isPixels(path) ? `${value} px` : String(value);
}

/** What a value is now, with both modes when they differ. */
export function currentText(look: Look, path: string, scope: Scope): string {
  const [light, dark] = (['light', 'dark'] as const).map(mode => valueText(path, valueOf(look, path, mode)));
  return scope === 'both' && light !== dark ? `${light} light, ${dark} dark` : valueText(path, valueOf(look, path, scope));
}

/** "badge", "badge and tabs", "badge, tabs and 2 more". */
export function listed(names: readonly string[], most = 3): string {
  const lower = names.map(name => name.toLowerCase());
  if (lower.length <= 1) return lower.join('');
  const rest = lower.length - most;
  return rest > 0 ? `${lower.slice(0, most).join(', ')} and ${rest} more` : `${lower.slice(0, -1).join(', ')} and ${lower.at(-1)}`;
}
