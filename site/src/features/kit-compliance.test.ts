import {readFileSync, readdirSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';

// The site must be built with the Kit, not raw HTML controls or ad-hoc
// styling. This sweep fails with obvious file-level errors when a raw
// element, a router link, a glyph icon or a hardcoded colour sneaks in.
// Brand glyphs used as the logo are allow-listed explicitly.

const SRC = fileURLToPath(new URL('..', import.meta.url));

const rawElementHint = /<(button|a|input|textarea|select|table|dialog|details)(\s|>)/;
const rawElementFix: Record<string, string> = {
  button: '<Button> from the kit',
  a: '<Link> from the kit',
  input: '<Input> or <SearchField> from the kit',
  textarea: '<Textarea> from the kit',
  select: '<Select> from the kit',
  table: '<DataTable> from the kit',
  dialog: '<Dialog> from the kit',
  details: '<Disclosure> from the kit',
};
// Glyphs used as icons in JSX text. The brand mark is the <RevidoMark> SVG, never a glyph.
const glyphIcons = /[◐☀☰↗←→✦◈▧◷◉◌⌄×✖☎✚]/;

function collectFiles(directory: string, extension: RegExp): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(directory, {withFileTypes: true})) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      // Generated files mirror kit example code, not site authorship.
      if (entry.name === 'generated') continue;
      found.push(...collectFiles(path, extension));
    }
    else if (extension.test(entry.name) && !/\.test\.[jt]sx?$/.test(entry.name)) found.push(path);
  }
  return found;
}

type Violation = {file: string; line: number; message: string};

function scanLineContent(file: string, lineNumber: number, line: string, violations: Violation[]): void {
  if (/from\s'next\/link'/.test(line) || /from\s"next\/link"/.test(line)) {
    violations.push({file, line: lineNumber, message: "imports Link from 'next/link' — import { Link } from '@revido/kit' so navigation goes through KitProvider."});
  }
  const element = rawElementHint.exec(line);
  // Skip navigation uses native fragment focus before the Kit router hydrates.
  const nativeSkipLink = file === 'features/navigation/site-shell.tsx' && line.includes('<a href="#main-content">Skip to content</a>');
  if (element && !nativeSkipLink) {
    violations.push({file, line: lineNumber, message: `renders raw <${element[1]}> — use ${rawElementFix[element[1]]!}.`});
  }
  const glyph = glyphIcons.exec(line);
  if (glyph) {
    violations.push({file, line: lineNumber, message: `uses the glyph "${glyph[0]}" as an icon — use <Icon as={…}> with a lucide-react icon.`});
  }
}

function scanSourceFiles(): Violation[] {
  const violations: Violation[] = [];
  for (const path of collectFiles(SRC, /\.(tsx|ts)$/)) {
    const file = relative(SRC, path);
    readFileSync(path, 'utf8').split('\n').forEach((line, index) => scanLineContent(file, index + 1, line, violations));
  }
  return violations;
}

const colorFunction = /(?:rgba?|hsla?|hwb|oklab|oklch|lab|lch|color)\(/;
// color-mix is fine when its first colour is a Kit token; a literal colour
// smuggled into a mix is not. (The colour regex above does not cover mixes.)
function usesRawColorMix(source: string): boolean {
  for (const mix of source.matchAll(/color-mix\(\s*(?:in\s+[\w-]+\s*,\s*)?([^,)]+)/g)) {
    if (!/^var\(/.test(mix[1]!.trim())) return true;
  }
  return false;
}
const namedColor = /:\s*(white|black)([;}\s,]|$)/;

function scanStyles(): Violation[] {
  const violations: Violation[] = [];
  for (const path of collectFiles(SRC, /\.css$/)) {
    const file = relative(SRC, path);
    readFileSync(path, 'utf8').split('\n').forEach((line, index) => {
      // The posters behind the pictures keep their color in light and dark, so they are written here once.
      if (file === 'app/globals.css' && /^\s*--poster-\w+: #[0-9a-f]{6}; --poster-\w+-ink: #[0-9a-f]{6};$/.test(line)) return;
      const hex = /#[0-9a-fA-F]{3,8}\b/.exec(line);
      if (hex) violations.push({file, line: index + 1, message: `hardcodes the colour ${hex[0]} — use a Kit token (var(--…)) so light and dark follow the theme.`});
      else if (colorFunction.test(line) || usesRawColorMix(line)) violations.push({file, line: index + 1, message: 'uses a colour function — use a Kit token (var(--…)) so light and dark follow the theme.'});
      else { const named = namedColor.exec(line); if (named) violations.push({file, line: index + 1, message: `hardcodes ${named[1]} — use a Kit token (var(--…)) so light and dark follow the theme.`}); }
    });
  }
  return violations;
}

// A Kit component owns its own surface, radius, elevation and type scale.
// The ESLint restyle rule only looks at literal `className` props, so a rule in
// a CSS module (or a `inputClassName` escape hatch) can restyle the Kit
// invisibly. Cross-check JSX class applications against CSS declarations so
// this class of violation fails loudly here instead.
const KIT_OWNED_DECLARATION = /\b(background|background-color|border-radius|box-shadow|outline)\s*:/;
const documentedExceptions: Record<string, string> = {
  'css:scope': 'a theme scope always paints a background, and on the home page the colored stage behind it has to show',
  'css:composer': 'the composer card is the single input surface; its shadow is the focus ring',
  'input:composer-input': 'the composer is one input surface, so its field drops its own chrome',
};

type ClassApplication = {kind: 'class' | 'input'; file: string; cssFile?: string};

function kitComponentNames(): Set<string> {
  const names = new Set<string>();
  for (const path of collectFiles(SRC, /\.(tsx|ts)$/)) {
    const source = readFileSync(path, 'utf8');
    for (const spec of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]@revido\/kit['"]/g)) {
      for (const raw of spec[1]!.split(',')) {
        const name = raw.trim().split(/\s+as\s+/).pop()!.trim();
        if (/^[A-Z]/.test(name)) names.add(name);
      }
    }
  }
  return names;
}

function classApplications(kitNames: Set<string>): Map<string, ClassApplication> {
  const found = new Map<string, ClassApplication>();
  for (const path of collectFiles(SRC, /\.(tsx|ts)$/)) {
    const file = relative(SRC, path);
    const source = readFileSync(path, 'utf8');
    const styleImports = [...source.matchAll(/import\s+(\w+)\s+from\s+['"]([^'"]+\.module\.css)['"]/g)];
    for (const line of source.split('\n')) {
      for (const tag of line.matchAll(/<([A-Z]\w*)\b[^>]*>/g)) {
        if (!kitNames.has(tag[1]!)) continue;
        for (const [kind, attribute] of [['class', 'className'], ['input', 'inputClassName']] as const) {
          const literal = new RegExp(`${attribute}="([^"]+)"`).exec(tag[0]);
          const module = new RegExp(`${attribute}=\\{(\\w+)\\.(\\w+)\\}`).exec(tag[0]);
          const styleImport = module && styleImports.find(item => item[1] === module[1]);
          const cssFile = styleImport ? relative(SRC, join(dirname(path), styleImport[2]!)) : undefined;
          const value = literal?.[1] ?? module?.[2];
          if (value) for (const name of value.split(/\s+/).filter(Boolean)) found.set(name, {kind, file, cssFile});
        }
      }
    }
  }
  return found;
}

function scanInvisibleRestyle(): Violation[] {
  const violations: Violation[] = [];
  const applications = classApplications(kitComponentNames());
  for (const path of collectFiles(SRC, /\.css$/)) {
    const file = relative(SRC, path);
    const source = readFileSync(path, 'utf8');
    for (const rule of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selector = rule[1]!;
      const declarations = rule[2]!;
      const line = source.slice(0, rule.index).split('\n').length;
      if (!KIT_OWNED_DECLARATION.test(declarations)) continue;
      const subject = selector.split(/[\s,>+~]+/).pop() ?? '';
      for (const [name, application] of applications) {
        if (application.kind !== 'class') continue;
        if (application.cssFile && application.cssFile !== file) continue;
        if (!new RegExp(`\\.${name}\\b`).test(subject)) continue;
        if (documentedExceptions[`css:${name}`]) continue;
        violations.push({file, line, message: `restyles Kit surface/type via .${name} (applied to a Kit component in ${application.file}) — use Kit props/tokens.`});
      }
    }
  }
  for (const [name, application] of applications) {
    if (application.kind !== 'input') continue;
    if (documentedExceptions[`input:${name}`]) continue;
    violations.push({file: application.file, line: 1, message: `uses inputClassName="${name}" — Kit form controls own their own chrome; use props/tokens instead.`});
  }
  return violations;
}

describe('site is built with the kit', () => {
  it('never renders raw interactive elements or router links', () => {
    const violations = scanSourceFiles();
    expect(violations.map(({file, line, message}) => `${file}:${line} ${message}`), 'Kit compliance violations found').toEqual([]);
  });

  it('never hardcodes colours; styles use Kit tokens', () => {
    const violations = scanStyles();
    expect(violations.map(({file, line, message}) => `${file}:${line} ${message}`), 'Hardcoded colours found').toEqual([]);
  });

  it('uses present Kit size tokens for layout', () => {
    const tokens = readFileSync(new URL('../../../src/generated/tokens.css', import.meta.url), 'utf8');
    const known = new Set([...tokens.matchAll(/(--size-step-\d+(?:-\d+)?)\s*:/g)].map(match => match[1]));
    const unknown = collectFiles(SRC, /\.(css|tsx)$/).flatMap(path =>
      [...new Set(readFileSync(path, 'utf8').match(/--size-step-\d+(?:-\d+)?/g))]
        .filter(token => !known.has(token))
        .map(token => `${relative(SRC, path)} uses ${token}`));
    expect(unknown).toEqual([]);
  });

  it('never restyles Kit components through CSS or inputClassName', () => {
    const violations = scanInvisibleRestyle();
    expect(violations.map(({file, line, message}) => `${file}:${line} ${message}`), 'Invisible Kit restyle found').toEqual([]);
  });
});
