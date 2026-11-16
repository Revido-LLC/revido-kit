import {readFileSync, readdirSync} from 'node:fs';
import {join, relative} from 'node:path';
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
// Glyphs used as icons in JSX text. ✳ is the brand mark and stays.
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
    violations.push({file, line: lineNumber, message: "imports Link from 'next/link' — import { Link } from '@revido-llc/kit' so navigation goes through KitProvider."});
  }
  const element = rawElementHint.exec(line);
  if (element) {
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
const namedColor = /:\s*(white|black)([;}\s,]|$)/;

function scanStyles(): Violation[] {
  const violations: Violation[] = [];
  for (const path of collectFiles(SRC, /\.css$/)) {
    const file = relative(SRC, path);
    readFileSync(path, 'utf8').split('\n').forEach((line, index) => {
      const hex = /#[0-9a-fA-F]{3,8}\b/.exec(line);
      if (hex) violations.push({file, line: index + 1, message: `hardcodes the colour ${hex[0]} — use a Kit token (var(--…)) so light and dark follow the theme.`});
      else if (colorFunction.test(line)) violations.push({file, line: index + 1, message: 'uses a colour function — use a Kit token (var(--…)) so light and dark follow the theme.'});
      else { const named = namedColor.exec(line); if (named) violations.push({file, line: index + 1, message: `hardcodes ${named[1]} — use a Kit token (var(--…)) so light and dark follow the theme.`}); }
    });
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
});
