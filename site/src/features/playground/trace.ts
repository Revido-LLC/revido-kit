import {createKitThemeSnapshot, type Mode} from '@revido/kit/tokens';
import {CATEGORIES, MAIN_COLORS, PILL, VALUE_GROUPS, isChoice, themeFromLook, valueOf, withValue, type Look, type ThemeValue} from './model';
import {isPart, partName} from './parts';
import type {PartInfo, PartRef} from './stage-protocol';

/**
 * Which theme values shape which part, found by trying: change one value, compare what is drawn, put it back. All of
 * that happens within one task, so nothing of it reaches the screen. It needs no list of components to keep up to date.
 */

/** What a value does to an element. */
export type Role = 'fill' | 'text' | 'line' | 'depth' | 'corners' | 'height' | 'case' | 'space';

const VALUES: readonly ThemeValue[] = VALUE_GROUPS.flatMap(group => group.values);
// A font reaches every text; it is a choice for the whole theme, not for a part.
const PATHS = [...MAIN_COLORS.map(color => color.path), CATEGORIES, ...VALUES.map(value => value.path).filter(path => path !== 'font.sans')];
const VIVID = ['#C026D3', '#65A30D'] as const;

/** The look with one value clearly different, once for each option when there are several. */
function variations(look: Look, path: string, mode: Mode): Look[] {
  if (path === CATEGORIES) return [withValue(look, path, Array(8).fill(look[path] === undefined ? VIVID[0] : VIVID[1]).join())];
  const value = VALUES.find(each => each.path === path);
  if (!value) return [withValue(look, path, look[path] === VIVID[0] ? VIVID[1] : VIVID[0])];
  const now = valueOf(look, path, value.perMode ? mode : 'both');
  if (isChoice(value)) return value.options.filter(option => option !== now).map(option => withValue(look, path, option));
  return [withValue(look, path, Number(now) >= PILL ? 3 : Number(now) + (value.step === 1 ? 5 : 1.5))];
}

const ROLES: readonly (readonly [Role, readonly (keyof CSSStyleDeclaration & string)[]])[] = [
  ['fill', ['backgroundColor', 'backgroundImage']],
  ['text', ['color', 'fill', 'stroke']],
  ['line', ['borderTopColor', 'borderTopWidth', 'borderBottomColor', 'borderInlineStartColor', 'borderInlineStartWidth']],
  ['depth', ['boxShadow']],
  ['corners', ['borderTopLeftRadius', 'borderBottomRightRadius']],
  ['height', ['height']],
  ['case', ['textTransform']],
  ['space', ['paddingTop']],
];
const PSEUDO = ['::before', '::after'] as const;

interface Target {element: Element; styles: {style: CSSStyleDeclaration; pseudo: boolean}[]}
/** For one theme value: what it does to each element it reaches. */
type Reach = ReadonlyMap<Element, ReadonlySet<Role>>;

const scopes = () => [...document.querySelectorAll<HTMLElement>('[data-slot=kit-theme-scope],[data-slot=kit-theme-portals]')];

function targets(): Target[] {
  const all: Target[] = [];
  for (const scope of scopes()) for (const element of scope.querySelectorAll('*')) {
    // An icon is one thing; its strokes follow it.
    if (element.parentElement?.closest('svg') || (element instanceof HTMLElement && element.offsetParent === null && getComputedStyle(element).position !== 'fixed')) continue;
    const styles = [{style: getComputedStyle(element), pseudo: false}];
    for (const pseudo of PSEUDO) {
      const style = getComputedStyle(element, pseudo);
      if (style.content !== 'none' && style.content !== 'normal') styles.push({style, pseudo: true});
    }
    all.push({element, styles});
  }
  return all;
}

/** An invisible line, fill or shadow is not worth a control, so those read as nothing. */
function draw({element, styles}: Target): string[] {
  return ROLES.map(([role, properties]) => {
    if (role === 'height' && !isPart(element)) return '';
    return styles.map(({style, pseudo}) => {
      if (pseudo && (role === 'text' || role === 'height')) return '';
      if (role === 'line') return ['Top', 'Bottom', 'InlineStart'].map(side => {
        const width = style[`border${side}Width` as 'borderTopWidth'];
        return width === '0px' ? '' : `${width} ${style[`border${side}Color` as 'borderTopColor']}`;
      }).join();
      return properties.map(property => String(style[property])).join();
    }).join('|') + (role === 'fill' && styles.length > 1 ? styles.slice(1).map(({style}) => style.width).join() : '');
  });
}

/** Knows, for the page as it is now, what every theme value reaches. Works ahead when the browser is idle. */
export class Tracer {
  private reached = new Map<string, Reach>();
  private waiting = 0;
  private list: Target[] | null = null;
  private look: Look = {};
  private mode: Mode = 'light';

  /** Starts over: another page, mode or theme. What was known stays in use until the new answers are there. */
  reset(look: Look, mode: Mode, pageChanged: boolean, done: () => void) {
    this.look = look;
    this.mode = mode;
    this.list = null;
    if (pageChanged) this.reached.clear();
    cancelIdleCallback(this.waiting);
    const todo = [...PATHS];
    const work = (deadline: IdleDeadline) => {
      while (todo.length > 0 && deadline.timeRemaining() > 8) this.measure(todo.shift()!);
      if (todo.length > 0) this.waiting = requestIdleCallback(work);
      else {
        this.list = null;
        done();
      }
    };
    this.waiting = requestIdleCallback(work, {timeout: 4000});
  }

  stop() { cancelIdleCallback(this.waiting); }

  /** What one theme value does to each element. */
  reach(path: string): Reach { return this.reached.get(path) ?? this.measure(path); }

  /** The nearest thing around an element that a person can style, with the values that do it. */
  partAt(element: Element | null): {element: Element; info: PartInfo} | null {
    for (let part = element && ownerOf(element); part; part = nearestPart(part.parentElement)) {
      const at = part;
      const values = this.valuesOf(at);
      if (values.length > 0) return {element: at, info: {...refOf(at), values: values.map(value => ({...value, also: this.sharedBy(value.path, at).names})), inside: this.around(at)}};
    }
    return null;
  }

  private around(part: Element): PartRef[] {
    const found: PartRef[] = [];
    for (let outer = nearestPart(part.parentElement); outer && found.length < 3; outer = nearestPart(outer.parentElement)) {
      const ref = refOf(outer);
      if (found.at(-1)?.name !== ref.name && ref.name !== partName(part) && this.valuesOf(outer).length > 0) found.push(ref);
    }
    return found;
  }

  private valuesOf(part: Element): Omit<PartInfo['values'][number], 'also'>[] {
    const own = ownElements(part);
    const found = PATHS.flatMap(path => {
      const reach = this.reach(path);
      const roles = new Set(own.flatMap(element => [...reach.get(element) ?? []]));
      return roles.size > 0 ? [{path, roles: [...roles]}] : [];
    });
    // Every text follows the grays and every size follows the density, so on their own those say nothing about a part.
    if (!found.some(({path}) => path !== 'density' && path !== 'colors.gray')) return [];
    const shapes = (role: Role) => role !== 'text' && role !== 'height';
    const holdsParts = [...part.querySelectorAll('[data-slot]')].some(inner => isPart(inner) && this.reach('density').get(inner)?.has('height'));
    return found.filter(({path, roles}) => path === 'density' ? roles.includes('height') && !holdsParts
      : path === 'colors.gray' ? roles.some(shapes) : true);
  }

  /** The other parts a value changes, for the dashed outlines: what is visible of them, and what they are called. */
  sharedBy(path: string, except: Element | null): {elements: Element[]; names: string[]} {
    const seen = new Set<Element>();
    for (const [element, roles] of this.reach(path)) {
      if (![...roles].some(role => role !== 'text')) continue;
      const part = isPart(element) ? element : ownerOf(element);
      if (part && part !== except && element.isConnected) seen.add(part);
    }
    const elements = [...seen];
    return {elements, names: [...new Set(elements.map(partName))].filter(name => !except || name !== partName(except))};
  }

  private measure(path: string): Reach {
    const base = createKitThemeSnapshot(themeFromLook(this.look), this.mode).variables;
    const found = new Map<Element, Set<Role>>();
    const list = this.list ??= targets();
    const roots = scopes();
    const page = document.documentElement;
    page.setAttribute('data-measuring', '');
    const before = list.map(draw);
    for (const look of variations(this.look, path, this.mode)) {
      const next = createKitThemeSnapshot(themeFromLook(look), this.mode).variables;
      const changed = (Object.keys(next) as (keyof typeof next)[]).filter(name => next[name] !== base[name]);
      if (changed.length === 0) continue;
      const old = roots.map(root => changed.map(name => root.style.getPropertyValue(name)));
      for (const root of roots) for (const name of changed) root.style.setProperty(name, next[name]!);
      list.forEach((target, index) => {
        const after = draw(target);
        ROLES.forEach(([role], at) => {
          if (after[at] === before[index]![at]) return;
          const roles = found.get(target.element) ?? new Set<Role>();
          found.set(target.element, roles.add(role));
        });
      });
      roots.forEach((root, at) => changed.forEach((name, index) => {
        const value = old[at]![index]!;
        if (value) root.style.setProperty(name, value);
        else root.style.removeProperty(name);
      }));
    }
    // Reads the old values back before transitions are allowed again, so none of them starts.
    if (list[0]) void list[0].styles[0]!.style.color;
    for (const root of roots) void getComputedStyle(root).color;
    page.removeAttribute('data-measuring');
    // Text color is handed down, so only the element where it starts counts.
    const own = new Map([...found].map(([element, roles]): [Element, Set<Role>] => [element, roles.has('text') && element.parentElement && found.get(element.parentElement)?.has('text') && !isPart(element) ? new Set([...roles].filter(role => role !== 'text')) : roles]));
    for (const [element, roles] of own) if (roles.size === 0) own.delete(element);
    this.reached.set(path, own);
    return own;
  }
}

/** A sliding highlight sits beside the items it marks; it belongs to the item it covers. */
const isIndicator = (element: Element) => /-indicator$/.test(element.getAttribute('data-slot') ?? '') && !isPart(element);

function coveredBy(indicator: Element): Element | null {
  const box = indicator.getBoundingClientRect();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const near = [...indicator.parentElement?.querySelectorAll('[data-slot]') ?? []].filter(isPart);
  return near.find(part => {
    const own = part.getBoundingClientRect();
    return own.width > 0 && x >= own.left && x <= own.right && y >= own.top && y <= own.bottom;
  }) ?? null;
}

function ownerOf(element: Element): Element | null {
  const marker = element.closest('[data-slot$="-indicator"]');
  if (marker && isIndicator(marker)) return coveredBy(marker) ?? nearestPart(marker);
  return nearestPart(element);
}

const nearestPart = (element: Element | null): Element | null => {
  for (let at = element; at; at = at.parentElement) if (isPart(at)) return at;
  return null;
};

/** A part with everything in it that is not a part itself, and the highlight behind it. */
function ownElements(part: Element): Element[] {
  const own: Element[] = [part];
  const walk = (element: Element) => {
    for (const child of element.children) if (!isPart(child) && !isIndicator(child)) {
      own.push(child);
      walk(child);
    }
  };
  walk(part);
  const markers = [...part.closest('[data-slot$="-group"],[data-slot$="-content"],nav,[role=tablist],[role=radiogroup]')?.querySelectorAll('[data-slot$="-indicator"]') ?? []];
  return [...own, ...markers.filter(marker => isIndicator(marker) && coveredBy(marker) === part)];
}

/** Where an element is in the page. Both sides of a divider draw the same page, so it fits both. */
export function placeOf(element: Element): string {
  const steps: number[] = [];
  for (let at = element; at !== document.body && at.parentElement; at = at.parentElement) steps.unshift([...at.parentElement.children].indexOf(at));
  return steps.join('.');
}
export function elementAt(place: string): Element | null {
  let at: Element | undefined = document.body;
  for (const step of place.split('.')) at = at?.children[Number(step)];
  return at ?? null;
}
const refOf = (element: Element): PartRef => ({place: placeOf(element), name: partName(element)});
