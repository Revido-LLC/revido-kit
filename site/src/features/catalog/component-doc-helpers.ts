/** A prop as the registry documents it: Kit's own prop, an inherited React Aria prop, or a plain DOM attribute. */
export interface PropDoc {
  name: string;
  type?: string;
  required?: boolean;
  default?: unknown;
  description?: string;
  /** Where the prop comes from: `kit`, `react-aria` or `dom`. Unknown values group with the Kit props. */
  source?: string;
  /** Why not to use it any more; `yes` when the source gives no reason. */
  deprecated?: string;
  /** The error it can cause. */
  throws?: string;
}

export interface GroupedProps {
  kit: PropDoc[];
  reactAria: PropDoc[];
  dom: PropDoc[];
}

const isElementName = (name: string) => /^[A-Z][A-Za-z0-9]*$/.test(name);

/** The parts of a component that can be written as an element: no hooks, types or lowercase exports, each one once. */
export function elementParts(componentName: string, subcomponents: readonly string[]): string[] {
  return [...new Set(subcomponents)].filter(name => name !== componentName && isElementName(name));
}

/** The import statement for a component with its parts, over as many lines as it needs. */
export function importStatement(names: readonly string[], path: string): string {
  const line = `import { ${names.join(', ')} } from '${path}';`;
  if (line.length <= 84) return line;
  const lines: string[] = [];
  for (const name of names) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + name.length < 78) lines[lines.length - 1] = `${last} ${name},`;
    else lines.push(`  ${name},`);
  }
  return `import {\n${lines.join('\n')}\n} from '${path}';`;
}

/** Props split by where they come from, each group keeping the registry order. */
export function groupPropsBySource(props: readonly PropDoc[]): GroupedProps {
  const grouped: GroupedProps = {kit: [], reactAria: [], dom: []};
  for (const prop of props) {
    if (prop.source === 'react-aria') grouped.reactAria.push(prop);
    else if (prop.source === 'dom') grouped.dom.push(prop);
    else grouped.kit.push(prop);
  }
  return grouped;
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();
// A sentence ends at a mark followed by a space and something that can start the next one.
const SENTENCE_END = /(?<=[.!?][)"”]?)\s+(?=[A-Z`"“(])/;
const LONG_LEAD = 120;

/** The first sentence, and what follows it. */
export function splitSentence(text: string): {first: string; rest: string} {
  const clean = oneLine(text);
  const [first = ''] = clean.split(SENTENCE_END, 1);
  return {first, rest: clean.slice(first.length).trim()};
}

/** The one short line under a component's name: the first sentence, cut at its first natural pause when it runs long. */
export function leadSentence(description: string): string {
  const {first} = splitSentence(description);
  if (first.length <= LONG_LEAD) return first;
  const pauses = [...first.matchAll(/; | — |: /g)].map(match => match.index).filter(index => index >= 24 && index <= LONG_LEAD);
  // A cut inside brackets or code ticks would leave them open.
  const cut = pauses.reverse().find(index => {
    const head = first.slice(0, index);
    return (head.match(/\(/g)?.length ?? 0) === (head.match(/\)/g)?.length ?? 0) && (head.match(/`/g)?.length ?? 0) % 2 === 0;
  });
  return cut === undefined ? first : `${first.slice(0, cut)}.`;
}

/** Everything the registry says about a component that the lead does not, as paragraphs. Nothing is said twice. */
export function goodToKnow(description: string, docs?: string, lead = leadSentence(description)): string[] {
  const paragraphs = (docs ?? '').split(/\n\s*\n/).map(oneLine).filter(Boolean);
  const said = oneLine(description);
  if (!paragraphs.join(' ').includes(said)) paragraphs.unshift(said);
  const first = paragraphs[0]!;
  const remaining = first.startsWith(`${lead} `) ? first.slice(lead.length).trim() : first === lead ? '' : first;
  return [remaining, ...paragraphs.slice(1)].filter(Boolean);
}

/** One row of the keyboard table. `keys` is null for a sentence that is not about one key. */
export interface KeyboardRow {keys: KeyPart[] | null; action: string}
export type KeyPart = {key: string} | {text: string};

const KEY = String.raw`(?:Arrow ?(?:Up|Down|Left|Right)(?![a-z])|Arrow keys|(?:Up|Down|Left|Right)(?![a-zA-Z])|Page ?(?:Up|Down)|(?:Home|End|Enter|Return|Space|Tab|Shift|Escape|Esc|Backspace|Delete|Alt|Option|Ctrl|Control|Cmd)(?![a-zA-Z])|F\d{1,2}|[⌘⌥⌃⇧]+(?:F\d{1,2}|[A-Z0-9](?![a-z]))?|[↑↓\u2190\u2192]|(?<![A-Za-z])[A-Z](?![A-Za-z])|@|#|\[\[)`;
const KEYS_FIRST = new RegExp(String.raw`^(${KEY}(?:(?: ?[/+] ?| or |, | and )${KEY})*):? (?!order|stop)([a-z“].+)$`);

const keyParts = (text: string): KeyPart[] => text.startsWith('/') ? [{key: '/'}, ...keyParts(text.slice(1))] : text.split(new RegExp(`(${KEY})`, 'g'))
  .map((part, index): KeyPart => index % 2 === 1 ? {key: part} : {text: part.replaceAll('/', ' or ').replace(/\s+/g, ' ').trim()})
  .filter(part => 'key' in part || part.text !== '');
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Keyboard notes as table rows. The registry writes them as "Enter / Space — open it", or as a short sentence. */
export function keyboardRows(notes: readonly string[]): KeyboardRow[] {
  return notes.flatMap(note => note.split(/; (?=[^;—]{1,40} — )/)).map((note): KeyboardRow => {
    const split = note.indexOf(' — ');
    if (split > 0) return {keys: keyParts(note.slice(0, split)), action: sentence(note.slice(split + 3))};
    const match = KEYS_FIRST.exec(note);
    return match ? {keys: keyParts(match[1]!), action: sentence(match[2]!)} : {keys: null, action: note};
  });
}

/** Where an exported name comes from, for the import line of a sample. */
export type ImportPaths = Readonly<Record<string, string>>;

/** What the samples use from React itself. */
const REACT_HOOKS: ReadonlySet<string> = new Set(['useState', 'useRef', 'useEffect', 'useMemo', 'useCallback', 'useId']);

/** The icons the samples use. They come from the icon package the Kit itself is built on. */
const SAMPLE_ICONS: ReadonlySet<string> = new Set(['AlertTriangle', 'Archive', 'Check', 'Clock', 'Info', 'LayoutGrid', 'List', 'Sparkles', 'XCircle']);

/** The sample with the imports it needs in front. A sample that already has imports stays as it is. */
export function withImports(code: string, paths: ImportPaths, fallback: string): string {
  if (/^import /m.test(code)) return code;
  const named = [...new Set([...code.matchAll(/(?<![\w$.])(?:<([A-Z]\w*)|(create[A-Z]\w*|use[A-Z]\w*)(?=[<(]))/g)].map(match => match[1] ?? match[2]!))];
  const used = named.filter(name => Object.hasOwn(paths, name));
  const icons = named.filter(name => !Object.hasOwn(paths, name) && SAMPLE_ICONS.has(name));
  const hooks = named.filter(name => !Object.hasOwn(paths, name) && REACT_HOOKS.has(name));
  if (used.length + icons.length === 0) return `${fallback}\n\n${code}`;
  const byPath = new Map<string, string[]>();
  if (hooks.length > 0) byPath.set('react', hooks);
  for (const name of used) byPath.set(paths[name]!, [...(byPath.get(paths[name]!) ?? []), name]);
  if (icons.length > 0) byPath.set('lucide-react', icons);
  return `${[...byPath].map(([path, names]) => importStatement(names, path)).join('\n')}\n\n${code}`;
}

/** An address for a heading inside the page. */
export const anchor = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
