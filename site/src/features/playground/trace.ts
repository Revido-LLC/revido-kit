import {createKitThemeSnapshot, type Mode} from '@revido/kit/tokens';
import {CATEGORIES, MAIN_COLORS, PILL, VALUES, isChoice, themeFromLook, valueOf, withValue, type Look} from './model';
import {isPart, partName} from './parts';
import type {PartInfo, PartRef} from './stage-protocol';

/**
 * Which theme values shape which part, found by trying: change one value, compare what is drawn, put it back. All of
 * that happens within one task, so nothing of it reaches the screen. It needs no list of components to keep up to date.
 */

/** What a value does to an element. */
export type Role = 'fill' | 'text' | 'line' | 'depth' | 'corners' | 'height' | 'case' | 'space';

// A font reaches every text; it is a choice for the whole theme, not for a part.
const PATHS = [...MAIN_COLORS.map(color => color.path), CATEGORIES, ...[...VALUES.keys()].filter(path => path !== 'font.sans')];
const VIVID = ['#C026D3', '#65A30D'] as const;

/** The look with one value clearly different, once for each option when there are several. */
function variations(look: Look, path: string, mode: Mode): Look[] {
  if (path === CATEGORIES) return [withValue(look, path, Array(8).fill(look[path] === undefined ? VIVID[0] : VIVID[1]).join())];
  const value = VALUES.get(path);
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
/** What a value can do at all, so that nothing else has to be read: reading is what takes the time. */
const CAN: readonly (readonly [RegExp, readonly Role[]])[] = [
  [/^(colors|surface|avatar)\./, ['fill', 'text', 'line', 'depth']],
  [/^radius\./, ['corners']],
  [/^shadow\./, ['depth']],
  [/^border\./, ['line', 'depth']],
];
const rolesFor = (path: string) => {
  const can = CAN.find(([pattern]) => pattern.test(path))?.[1];
  return ROLES.map(([role], at) => ({role, at})).filter(({role}) => !can || can.includes(role));
};
const PSEUDO = ['::before', '::after'] as const;

interface Target {element: Element; styles: {style: CSSStyleDeclaration; pseudo: boolean}[]}
/** For one theme value: what it does to each element it reaches. */
type Reach = ReadonlyMap<Element, ReadonlySet<Role>>;

/** Drawn, and not waiting unseen for a pointer such as the buttons on a row. */
export const isSeen = (element: Element) => element.checkVisibility({opacityProperty: true, visibilityProperty: true});

const scopes = () => [...document.querySelectorAll<HTMLElement>('[data-slot=kit-theme-scope],[data-slot=kit-theme-portals]')];

function targets(elements: Iterable<Element>): Target[] {
  const all: Target[] = [];
  for (const element of elements) {
    // An icon is one thing; its strokes follow it.
    if (element.parentElement?.closest('svg') || !isSeen(element)) continue;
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
function draw({element, styles}: Target, at: number): string {
  const [role, properties] = ROLES[at]!;
  if (role === 'height' && !isPart(element)) return '';
  const read = styles.map(({style, pseudo}) => {
    if (pseudo && (role === 'text' || role === 'height')) return '';
    if (role === 'line') return ['Top', 'Bottom', 'InlineStart'].map(side => {
      const width = style[`border${side}Width` as 'borderTopWidth'];
      return width === '0px' ? '' : `${width} ${style[`border${side}Color` as 'borderTopColor']}`;
    }).join();
    return properties.map(property => String(style[property])).join();
  }).join('|');
  return role === 'fill' && styles.length > 1 ? read + styles.slice(1).map(({style}) => style.width).join() : read;
}
const drawAll = (target: Target) => ROLES.map((_, at) => draw(target, at));

type Variables = ReturnType<typeof createKitThemeSnapshot>['variables'];
type Change = [name: string, value: string][];

/** A variable made from another one, such as a tint, keeps its old outcome further down unless it is set there again. */
function dependents(): (change: Change) => Change {
  const style = scopes()[0]?.style ?? [];
  const made = [...style].flatMap(name => {
    const value = scopes()[0]!.style.getPropertyValue(name);
    const from = [...value.matchAll(/var\((--[\w-]+)/g)].map(match => match[1]!);
    return from.length > 0 ? [{name, value, from}] : [];
  });
  return change => {
    const all = new Map(change);
    for (let size = 0; size !== all.size;) {
      size = all.size;
      for (const {name, value, from} of made) if (!all.has(name) && from.some(each => all.has(each))) all.set(name, value);
    }
    return [...all];
  };
}

/** Knows, for the page as it is now, what every theme value reaches. Can work ahead when the browser is idle. */
export class Tracer {
  private reached = new Map<string, Reach>();
  /** Answers for one part only, for a click that comes before the whole page is known. */
  private near: Map<string, Reach> | null = null;
  /** What was on the page when it was tried. Something that came later is not known, however complete the answers are. */
  private tried = new WeakSet<Element>();
  private done: () => void = () => undefined;
  private waiting = 0;
  private todo: string[] = [];
  private list: Target[] | null = null;
  private before: string[][] | null = null;
  private base: Variables | null = null;
  private changes = new Map<string, Change[]>();
  private look: Look = {};
  private mode: Mode = 'light';

  /** Starts over: another page, mode or theme. What was known can stay in use until `finish` has the new answers. */
  reset(look: Look, mode: Mode, keep: boolean) {
    this.stop();
    this.look = look;
    this.mode = mode;
    this.list = this.before = this.base = null;
    this.changes.clear();
    this.todo = [...PATHS];
    if (!keep) {
      this.reached.clear();
      this.tried = new WeakSet();
    }
  }

  /** Tries what has not been tried yet, a little at a time, and continues where it was stopped. */
  finish(done: () => void) {
    this.done = done;
    if (this.todo.length === 0) return;
    // One value at least each time: a fast screen or a busy computer may never have a long moment free.
    const work = (deadline: IdleDeadline) => {
      do this.measure(this.todo.shift()!); while (this.todo.length > 0 && deadline.timeRemaining() > 8);
      if (this.todo.length > 0) this.waiting = requestIdleCallback(work, {timeout: 200});
      else {
        this.tried = new WeakSet(this.list?.map(({element}) => element));
        this.list = this.before = null;
        done();
      }
    };
    this.waiting = requestIdleCallback(work, {timeout: 4000});
  }

  stop() { cancelIdleCallback(this.waiting); }

  /** Looks at the whole page again when `part` was not there, or not to be seen, the last time. */
  catchUp(part: Element) {
    // What is still not to be seen, or stands outside the theme, would not be found the next time either.
    if (this.todo.length > 0 || this.knows(part) || !isSeen(part) || !scopes().some(scope => scope !== part && scope.contains(part))) return;
    this.todo = [...PATHS];
    this.finish(this.done);
  }

  /** What one theme value does to each element. */
  private reach(path: string): Reach { return this.near?.get(path) ?? this.reached.get(path) ?? this.measure(path); }

  /** Whether every value has been tried on this page. */
  get isComplete() { return PATHS.every(path => this.reached.has(path)); }
  private knows(part: Element) { return this.isComplete && this.tried.has(part); }

  /** What a pointer is over. Until the page is known that is any part, because trying takes longer than a frame. */
  partUnder(element: Element | null): Element | null {
    const part = element && ownerOf(element);
    return part && this.knows(part) ? this.partAt(part)?.element ?? null : part;
  }

  /** The nearest thing around an element that a person can style, with the values that do it. */
  partAt(element: Element | null): {element: Element; info: PartInfo} | null {
    for (let part = element && ownerOf(element); part; part = nearestPart(part.parentElement)) {
      const at = part;
      const complete = this.knows(at);
      if (!complete) this.measureNear(at);
      const values = this.valuesOf(at);
      this.near = null;
      // What else a value changes and what the part sits in follow once the rest of the page is known.
      if (values.length > 0) return {element: at, info: {...refOf(at), values: values.map(value => ({...value, also: complete ? this.sharedBy(value.path, at).names : []})), inside: complete ? this.around(at) : [], holds: complete ? this.within(at) : []}};
    }
    return null;
  }

  /**
   * Tries every value on one part alone, which is many times faster than on the whole page: the part gets the changed
   * variables itself, with the ones that are made from them.
   */
  private measureNear(part: Element) {
    const own = ownElements(part);
    const list = targets(new Set([part, ...part.querySelectorAll('*'), ...own]));
    const roots = [part, ...own.filter(element => !part.contains(element))].filter(element => element instanceof HTMLElement);
    const near = {list, roots, before: null, complete: dependents()};
    this.near = new Map(PATHS.map(path => [path, this.measure(path, near)]));
  }

  /** The variables a value changes, once for each option when there are several. */
  private changesOf(path: string): Change[] {
    const known = this.changes.get(path);
    if (known) return known;
    const base = this.base ??= createKitThemeSnapshot(themeFromLook(this.look), this.mode).variables;
    const changes = variations(this.look, path, this.mode).map((look): Change => {
      const next = createKitThemeSnapshot(themeFromLook(look), this.mode).variables;
      return Object.entries(next).filter(([name, value]) => value !== base[name as keyof Variables]) as [string, string][];
    }).filter(change => change.length > 0);
    this.changes.set(path, changes);
    return changes;
  }

  private around(part: Element): PartRef[] {
    const found: PartRef[] = [];
    for (let outer = nearestPart(part.parentElement); outer && found.length < 3; outer = nearestPart(outer.parentElement)) {
      const ref = refOf(outer);
      if (!found.some(each => each.name === ref.name) && ref.name !== partName(part) && this.valuesOf(outer).length > 0) found.push(ref);
    }
    return found;
  }

  private within(part: Element): PartRef[] {
    const found = new Map<string, PartRef>();
    for (const inner of part.querySelectorAll('[data-slot]')) {
      if (found.size === 12) break;
      if (!isPart(inner) || !isSeen(inner) || found.has(partName(inner)) || partName(inner) === partName(part)) continue;
      if (this.valuesOf(inner).length > 0) found.set(partName(inner), refOf(inner));
    }
    return [...found.values()];
  }

  private valuesOf(part: Element): Omit<PartInfo['values'][number], 'also'>[] {
    const own = ownElements(part);
    const found = PATHS.flatMap(path => {
      // A part that only gets taller or shorter makes room for a value of something else.
      const real = (role: Role) => path === 'density' || role !== 'height';
      const reach = this.reach(path);
      const roles = new Set(own.flatMap(element => [...reach.get(element) ?? []].filter(real)));
      return roles.size > 0 ? [{path, roles: [...roles], inside: ![part, ...own.filter(isIndicator)].some(element => reach.has(element))}] : [];
    });
    // Every text follows the grays and every size follows the density, so on their own those say nothing about a part.
    if (!found.some(({path}) => path !== 'density' && path !== 'colors.gray')) return [];
    const shapes = (role: Role) => role !== 'text' && role !== 'height';
    const holdsParts = [...part.querySelectorAll('[data-slot]')].some(inner => isPart(inner) && this.reach('density').get(inner)?.has('height'));
    return found.filter(({path, roles}) => path === 'density' ? roles.includes('height') && !holdsParts
      // A colored part keeps a gray line or shadow at most, which nobody would look for here.
      : path === 'colors.gray' ? roles.includes('fill') || (roles.some(shapes) && !found.some(each => each.path !== path && each.path.startsWith('colors.') && each.roles.includes('fill'))) : true);
  }

  /** The other parts a value changes, for the dashed outlines: what is visible of them, and what they are called. */
  sharedBy(path: string, except: Element | null): {elements: Element[]; names: string[]} {
    const seen = new Set<Element>();
    for (const [element, roles] of this.reach(path)) {
      if (![...roles].some(role => role !== 'text')) continue;
      const part = isPart(element) ? element : ownerOf(element);
      if (part && part !== except && element.isConnected && isSeen(part)) seen.add(part);
    }
    const elements = [...seen];
    return {elements, names: [...new Set(elements.map(partName))].filter(name => !except || name !== partName(except))};
  }

  private measure(path: string, near?: {list: Target[]; roots: HTMLElement[]; before: string[][] | null; complete: (change: Change) => Change}): Reach {
    const found = new Map<Element, Set<Role>>();
    const roots = near?.roots ?? scopes();
    const looksAt = rolesFor(path);
    const page = document.documentElement;
    page.setAttribute('data-measuring', '');
    const list = near?.list ?? (this.list ??= targets(scopes().flatMap(scope => [...scope.querySelectorAll('*')])));
    const before = near ? near.before ??= list.map(drawAll) : this.before ??= list.map(drawAll);
    for (const change of this.changesOf(path)) {
      const set = near ? near.complete(change) : change;
      const undo = roots.map(root => {
        const attribute = root.getAttribute('style');
        const old = set.map(([name]) => root.style.getPropertyValue(name));
        for (const [name, value] of set) root.style.setProperty(name, value);
        return () => {
          set.forEach(([name], index) => {
            if (old[index]) root.style.setProperty(name, old[index]);
            else root.style.removeProperty(name);
          });
          // Reading it first writes it out; without that Chrome leaves an empty one behind.
          if (attribute === null && root.getAttribute('style') !== null) root.removeAttribute('style');
        };
      });
      const differs: {target: Target; index: number; at: number; role: Role; after: string}[] = [];
      list.forEach((target, index) => {
        for (const {role, at} of looksAt) {
          const after = draw(target, at);
          if (after !== before[index]![at]) differs.push({target, index, at, role, after});
        }
      });
      for (const each of undo) each();
      // The page can have changed by itself since it was read, for example under the pointer. That is not the value's doing.
      for (const {target, index, at, role, after} of differs) {
        before[index]![at] = draw(target, at);
        if (after !== before[index]![at]) found.set(target.element, (found.get(target.element) ?? new Set<Role>()).add(role));
      }
    }
    // Reads the old values back before transitions are allowed again, so none of them starts.
    if (list[0]) void list[0].styles[0]!.style.color;
    for (const root of roots) void getComputedStyle(root).color;
    page.removeAttribute('data-measuring');
    // Text color is handed down, so only the element where it starts counts.
    const own = new Map([...found].map(([element, roles]): [Element, Set<Role>] => [element, roles.has('text') && element.parentElement && found.get(element.parentElement)?.has('text') && !isPart(element) ? new Set([...roles].filter(role => role !== 'text')) : roles]));
    for (const [element, roles] of own) if (roles.size === 0) own.delete(element);
    if (!near) this.reached.set(path, own);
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
