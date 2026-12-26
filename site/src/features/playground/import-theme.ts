import {readValue, parsePlayground, withValue, CATEGORIES, HEX, PILL, type Look} from './model';
import {fontFromStack} from './fonts';
import {oklchToHex} from './readability';
import {themeId} from './export-theme';

export type Imported = {look: Look; name?: string; /** What was in the text but has no place in a Kit theme. */ skipped: string[]; /** Only a color: the rest of the theme stays as it is. */ colorOnly?: boolean; /** The text says more than the link in it, and only the link was read. */ linkOnly?: boolean} | {problem: string};

const NOTHING = 'No theme found in this text. Paste a color, a playground link, createTheme() code, theme JSON, or CSS variables.';

/** Reads one CSS color, or shadcn's bare `222 47% 11%`, as a hex. */
export function readColor(text: string): string | undefined {
  const raw = text.trim().toLowerCase();
  const six = HEX.exec(raw);
  if (six) return `#${six[1]!.toUpperCase()}`;
  const three = /^#([0-9a-f]{3})$/.exec(raw);
  if (three) return `#${[...three[1]!].map(digit => digit + digit).join('').toUpperCase()}`;
  const call = /^(rgba?|hsla?|oklch)\((.+)\)$/.exec(raw);
  const [kind, inner] = call ? [call[1]!.replace('a', ''), call[2]!] : ['hsl', raw];
  const parts = inner.split('/')[0]!.split(/[\s,]+/).filter(Boolean);
  if (parts.length < 3 || (!call && !parts[1]!.endsWith('%'))) return undefined;
  const [first, second, third] = parts.map(part => Number.parseFloat(part)) as [number, number, number];
  if (![first, second, third].every(Number.isFinite)) return undefined;
  const hex = (channels: number[]) => `#${channels.map(channel => Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  if (kind === 'rgb') return hex([first, second, third].map((channel, index) => parts[index]!.endsWith('%') ? channel * 2.55 : channel));
  if (kind === 'hsl') {
    const [s, l] = [second / 100, third / 100];
    const at = (shift: number) => {
      const k = (shift + first / 30) % 12;
      return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
    };
    return hex([at(0), at(8), at(4)]);
  }
  const l = parts[0]!.endsWith('%') ? first / 100 : first;
  // A color outside what a screen shows keeps its hue and loses saturation.
  for (let c = parts[1]!.endsWith('%') ? second * 0.004 : second; c >= 0; c -= 0.004) {
    const found = oklchToHex({l, c, h: third});
    if (found) return found;
  }
  return oklchToHex({l, c: 0, h: 0}) ?? undefined;
}

/** Reads an object as people write it in code: bare keys, single quotes, comments, trailing commas. It never runs it. */
export function readObject(source: string): Record<string, unknown> | undefined {
  let at = 0;
  const skip = () => { at += /^(?:\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)*/.exec(source.slice(at))![0].length; };
  const fail = (): never => { throw new Error('not an object'); };
  const string = (): string => {
    const quote = source[at++]!;
    let text = '';
    while (at < source.length && source[at] !== quote) {
      if (source[at] === '\\') at++;
      text += source[at++] ?? '';
    }
    return at++ < source.length ? text : fail();
  };
  const value = (depth: number): unknown => {
    skip();
    if (depth > 6) fail();
    const next = source[at]!;
    if (next === '{') {
      const entries: [string, unknown][] = [];
      for (at++, skip(); source[at] !== '}'; skip()) {
        let key: string;
        if (/["'`]/.test(source[at] ?? '')) key = string();
        else {
          key = /^[\w$]+/.exec(source.slice(at))?.[0] ?? fail();
          at += key.length;
        }
        skip();
        if (source[at++] !== ':') fail();
        entries.push([key, value(depth + 1)]);
        skip();
        if (source[at] === ',') at++;
        else if (source[at] !== '}') fail();
      }
      at++;
      return Object.fromEntries(entries);
    }
    if (next === '[') {
      const list: unknown[] = [];
      for (at++, skip(); source[at] !== ']'; skip()) {
        list.push(value(depth + 1));
        skip();
        if (source[at] === ',') at++;
        else if (source[at] !== ']') fail();
      }
      at++;
      return list;
    }
    if (/["'`]/.test(next ?? '')) return string();
    const word = /^[-+\w.]+/.exec(source.slice(at))?.[0] ?? fail();
    at += word.length;
    return word === 'true' ? true : word === 'false' ? false : word === 'null' || word === 'undefined' ? undefined : Number.isFinite(Number(word)) ? Number(word) : fail();
  };
  try {
    const found = value(0);
    return typeof found === 'object' && found !== null && !Array.isArray(found) ? found as Record<string, unknown> : undefined;
  } catch {
    return undefined;
  }
}

/** A color written as `{ l, c, h }`, which a Kit theme also takes. */
function exactColor(value: unknown): string | undefined {
  const {l, c, h} = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  return [l, c, h].every(part => typeof part === 'number') ? readColor(`oklch(${String(l)} ${String(c)} ${String(h)})`) : undefined;
}

/** A Kit theme as an object, from code or JSON. */
function fromObject(theme: Record<string, unknown>): Imported {
  let look: Look = {};
  const skipped: string[] = [];
  let used = 0;
  const set = (path: string, value: unknown, scope?: 'light' | 'dark') => {
    if (path === 'font.sans') {
      const font = fontFromStack(String(value));
      if (font) { look = withValue(look, path, font); used++; } else skipped.push(path);
      return;
    }
    const text = path === CATEGORIES ? (Array.isArray(value) ? value.map(color => readColor(String(color))).join() : '')
      : path.startsWith('colors.') ? exactColor(value) ?? readColor(String(value)) ?? '' : String(value);
    // A gray step has one value per mode; one number is the light one, as in createTheme().
    const surface = path.startsWith('surface.');
    const target = surface ? `${path}.${scope ?? 'light'}` : path;
    const read = readValue(scope && !surface ? `${path}.${scope}` : target, text);
    if (read === undefined) { skipped.push(scope ? `${path}.${scope}` : path); return; }
    look = withValue(look, target, read, surface ? 'both' : scope);
    used++;
  };
  for (const [group, values] of Object.entries(theme)) {
    if (group === 'name' || values === undefined) continue;
    if (typeof values !== 'object' || values === null || Array.isArray(values)) { set(group, values); continue; }
    for (const [key, value] of Object.entries(values as Record<string, unknown>)) {
      const path = `${group}.${key}`;
      // Another font than Inter already switches Inter's letter shapes off.
      if (value === undefined || path === 'font.features' || path === 'font.mono') continue;
      if (typeof value === 'object' && value !== null && !Array.isArray(value) && ('light' in value || 'dark' in value)) {
        for (const mode of ['light', 'dark'] as const) if ((value as Record<string, unknown>)[mode] !== undefined) set(path, (value as Record<string, unknown>)[mode], mode);
      } else set(path, value);
    }
  }
  const known = used > 0 || Object.keys(theme).join() === 'name';
  // Code always has a name; the one it gets without one is nobody's choice.
  const named = typeof theme.name === 'string' && theme.name !== themeId('');
  return known ? {look, skipped, ...(named ? {name: theme.name as string} : {})} : {problem: NOTHING};
}

/** Which variable of another kit, shadcn/ui first, says what a Kit color is. */
const CSS_COLORS: readonly (readonly [path: string, names: readonly string[]])[] = [
  ['colors.brand', ['primary', 'brand', 'color-primary', 'accent-9']],
  ['colors.gray', ['muted-foreground', 'gray-9', 'color-gray-500']],
  ['colors.error', ['destructive', 'error', 'danger', 'color-error']],
  ['colors.success', ['success', 'color-success']],
  ['colors.warning', ['warning', 'color-warning']],
  ['colors.info', ['info', 'color-info']],
];

function fromCss(css: string): Imported {
  const variables = new Map<string, string>();
  // The first block is the light theme in every kit we know; a dark block after it repeats the names.
  for (const [, name, value] of css.matchAll(/--([\w-]+)\s*:\s*([^;}]+)/g)) if (!variables.has(name!)) variables.set(name!, value!.trim());
  let look: Look = {};
  let used = 0;
  for (const [path, names] of CSS_COLORS) {
    const color = names.map(name => variables.get(name)).filter(value => value !== undefined).map(readColor).find(Boolean);
    if (!color) continue;
    look = withValue(look, path, color);
    used++;
  }
  const radius = /^([\d.]+)(rem|px|em)?$/.exec(variables.get('radius') ?? '');
  if (radius) {
    const px = Math.round(Number(radius[1]) * (radius[2] === 'px' ? 1 : 16));
    // Their one radius is the card; controls and buttons are a step smaller, as in shadcn/ui.
    const step = Math.max(0, px - 2);
    for (const [path, value] of [['radius.button', px > 40 ? PILL : step], ['radius.badge', px > 40 ? PILL : Math.max(0, px - 4)], ['radius.control', Math.min(step, 16)], ['radius.card', Math.min(px, 24)], ['radius.dialog', Math.min(px + 2, 28)]] as const) look = withValue(look, path, value);
    used++;
  }
  const font = fontFromStack(variables.get('font-sans') ?? '');
  if (font) { look = withValue(look, 'font.sans', font); used++; }
  return used > 0 ? {look, skipped: []} : {problem: NOTHING};
}

/** Turns pasted text into a look. */
export function importTheme(text: string): Imported {
  const source = text.trim();
  if (!source) return {problem: ''};
  const color = source.length < 60 ? readColor(source) : undefined;
  if (color) return {look: withValue({}, 'colors.brand', color), skipped: [], colorOnly: true};
  const call = source.indexOf('createTheme(');
  // A link inside a longer text holds the whole theme, but code beside it is what a person may have changed.
  const link = /\/playground(\?[^\s"'<>]+)/.exec(source)?.[1];
  if (link) {
    const {state, ignored} = parsePlayground(link, new Set());
    const name = state.name ? {name: state.name} : {};
    const code = call >= 0 ? readObject(source.slice(source.indexOf('{', call))) : undefined;
    const read = code && fromObject(code);
    // Code has the name as an id. The link has it as it was typed, unless someone changed the one in the code.
    if (read && 'look' in read) return state.name && themeId(state.name) === (read.name ?? themeId('')) ? {...read, ...name} : read;
    return {look: state.look, skipped: ignored.filter(each => !each.startsWith('show=')), ...name, ...(/--[\w-]+\s*:/.test(source) ? {linkOnly: true} : {})};
  }
  const object = source.indexOf('{', Math.max(call, 0));
  if (object >= 0 && (call >= 0 || !/--[\w-]+\s*:/.test(source))) {
    const read = readObject(source.slice(object));
    if (read) return fromObject(read);
  }
  return /--[\w-]+\s*:/.test(source) ? fromCss(source) : {problem: NOTHING};
}
