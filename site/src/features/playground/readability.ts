import {contrastReport, hexToOklch, type ContrastResult, type Mode} from '@revido/kit/tokens';
import {CATEGORIES, MAIN_COLORS, themeFromLook, withValue, type Look} from './model';

/** One thing that is hard to see or read, in plain words, with the nearest color that solves it. */
export interface Problem {
  /** The theme value that causes it. */
  path: string;
  title: string;
  detail: string;
  /** Applying `look` solves it; `color` is what to show on the button. */
  fix?: {color: string; look: Look};
}

const NAMES: Record<string, string> = {'colors.brand': 'Brand color', 'colors.success': 'Success color', 'colors.warning': 'Warning color', 'colors.error': 'Error color', 'colors.info': 'Info color'};

/** The theme color behind a failing pair. */
export function causeOf({foreground, background}: Pick<ContrastResult, 'foreground' | 'background'>): string {
  const names = `${foreground} ${background}`;
  if (/category-\d/.test(names)) return CATEGORIES;
  if (/destructive|danger/.test(names)) return 'colors.error';
  for (const status of ['success', 'warning', 'info']) if (names.includes(status)) return `colors.${status}`;
  if (/primary|brand|ring|accent|chat-outgoing/.test(names)) return 'colors.brand';
  return 'colors.gray';
}

const failures = (look: Look) => contrastReport(themeFromLook(look)).filter(result => !result.pass);
const inModes = (modes: ReadonlySet<Mode>) => modes.size === 2 ? 'in light and dark' : modes.has('light') ? 'on the light page' : 'on the dark page';

export function oklchToHex({l, c, h}: {l: number; c: number; h: number}): string | null {
  const a = c * Math.cos(h * Math.PI / 180);
  const b = c * Math.sin(h * Math.PI / 180);
  const [L, M, S] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map(cone => cone ** 3) as [number, number, number];
  const linear = [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
  if (linear.some(channel => channel < -0.001 || channel > 1.001)) return null;
  return `#${linear.map(channel => {
    const clipped = Math.min(1, Math.max(0, channel));
    return Math.round(255 * (clipped <= 0.0031308 ? 12.92 * clipped : 1.055 * clipped ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0');
  }).join('').toUpperCase()}`;
}

/** The same color a little darker or lighter, with as much of its saturation as a screen can show. */
function atLightness(hex: string, l: number): string {
  const {c, h} = hexToOklch(hex);
  for (let chroma = c; chroma > 0; chroma -= 0.004) {
    const color = oklchToHex({l, c: chroma, h});
    if (color) return color;
  }
  return oklchToHex({l, c: 0, h})!;
}

/** The nearest shade of one color without a problem, or undefined when no shade helps. */
function* nearest(hex: string, passes: (color: string) => boolean): Generator<undefined, string | undefined> {
  const {l} = hexToOklch(hex);
  const search = function* (end: number) {
    // The end of the range has to pass before it makes sense to look for where that starts.
    if (!passes(atLightness(hex, end))) return undefined;
    let [bad, good] = [l, end];
    while (Math.abs(good - bad) > 0.004) {
      yield;
      const middle = (good + bad) / 2;
      if (passes(atLightness(hex, middle))) good = middle;
      else bad = middle;
    }
    return {color: atLightness(hex, good), distance: Math.abs(good - l)};
  };
  return [yield* search(0.45), yield* search(0.8)].filter(found => found !== undefined).sort((a, b) => a.distance - b.distance)[0]?.color;
}

/** Everything that is hard to see or read in a look. Empty means it is fine in light and dark. */
export function findProblems(look: Look): Problem[] {
  const work = lookForProblems(look);
  for (;;) {
    const step = work.next();
    if (step.done) return step.value;
  }
}

/** The same in small steps. Looking for a better color tries many themes, which is too long for one frame. */
export function* lookForProblems(look: Look): Generator<undefined, Problem[]> {
  const byCause = new Map<string, ContrastResult[]>();
  for (const failure of failures(look)) {
    const cause = causeOf(failure);
    byCause.set(cause, [...byCause.get(cause) ?? [], failure]);
  }
  const problems: Problem[] = [];
  for (const [path, failed] of byCause) {
    yield;
    const worst = failed.reduce((low, each) => each.ratio / each.minimum < low.ratio / low.minimum ? each : low);
    const where = inModes(new Set(failed.map(each => each.mode)));
    const button = path === 'colors.brand' && worst.foreground === 'primary';
    const subject = button ? 'Buttons are hard to see' : path === CATEGORIES ? 'Category colors are hard to read' : path === 'colors.gray' ? 'Gray text is hard to read' : `${NAMES[path]!.replace(' color', '')} text is hard to read`;
    const other = failed.every(each => each.mode === 'light') ? ' Dark mode is fine.' : failed.every(each => each.mode === 'dark') ? ' Light mode is fine.' : '';
    problems.push({
      path, title: `${subject} ${where}`,
      detail: `${worst.ratio.toFixed(1)} of the ${worst.minimum.toFixed(1)} it needs.${other}`,
      fix: yield* fixFor(look, path),
    });
  }
  return problems;
}

function* fixFor(look: Look, path: string): Generator<undefined, Problem['fix']> {
  const current = look[path];
  const passes = (next: Look) => !failures(next).some(failure => causeOf(failure) === path);
  if (path === CATEGORIES && typeof current === 'string') {
    // Each category is judged on its own, so one bad color does not change the others.
    const colors = current.split(',');
    const fixed: string[] = [];
    for (const [index, color] of colors.entries()) {
      const own = (next: string) => {
        const pair = new RegExp(`category-${index + 1}(?!\\d)`);
        const trial = withValue(look, path, colors.with(index, next).join());
        return !failures(trial).some(failure => pair.test(`${failure.foreground} ${failure.background}`));
      };
      yield;
      fixed.push(own(color) ? color : (yield* nearest(color, own)) ?? color);
    }
    const next = withValue(look, path, fixed.join());
    return passes(next) ? {color: fixed.find((color, index) => color !== colors[index])!, look: next} : undefined;
  }
  if (typeof current !== 'string' || !MAIN_COLORS.some(color => color.path === path)) return undefined;
  const color = yield* nearest(current, shade => passes(withValue(look, path, shade)));
  return color ? {color, look: withValue(look, path, color)} : undefined;
}
