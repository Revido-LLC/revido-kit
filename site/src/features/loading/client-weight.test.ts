import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {expect, it} from 'vitest';

const SRC = resolve(import.meta.dirname, '../..');
const files = readdirSync(SRC, {recursive: true, encoding: 'utf8'}).filter(file => /\.tsx?$/.test(file) && !/\.test\./.test(file)).map(file => join(SRC, file));
/** What a file brings into the same script: not its types, not what it loads later. */
const importsOf = (code: string) => [...code.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]/gm)].map(([, name]) => name!);
const fileOf = (from: string, name: string) => ['.ts', '.tsx', '/index.ts', '/index.tsx', ''].map(end => resolve(dirname(from), name) + end).find(path => files.includes(path) && existsSync(path));

// The registry is 1.5 MB. A server component reads what it needs from it and hands that over.
it('keeps the whole registry out of every script for the browser', () => {
  const found: string[] = [];
  for (const start of files.filter(file => /^(['"])use client\1/.test(readFileSync(file, 'utf8')))) {
    const seen = new Set([start]);
    for (const file of seen) for (const name of importsOf(readFileSync(file, 'utf8'))) {
      if (name === '@revido/kit/registry.json') found.push(`${relative(SRC, start)} through ${relative(SRC, file)}`);
      const next = name.startsWith('.') ? fileOf(file, name) : undefined;
      if (next) seen.add(next);
    }
  }
  expect(found).toEqual([]);
});
