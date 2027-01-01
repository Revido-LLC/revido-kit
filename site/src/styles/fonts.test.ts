import {readFileSync, statSync} from 'node:fs';
import {expect, it} from 'vitest';

const css = readFileSync(new URL('./fonts.css', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
const faces = [...css.matchAll(/url\("([^"]+)"\)[^}]*font-style:(\w+)[^}]*unicode-range:([^}]+)\}/g)].map(([, url, style, range]) => ({
  url: url!, style: style!,
  ranges: range!.split(',').map(part => part.replace('U+', '').split('-').map(code => parseInt(code, 16))).map(([start, end]) => [start!, end ?? start!] as const),
}));

const inRange = (code: number) => ({ranges}: (typeof faces)[number]) => ranges.some(([start, end]) => code >= start && code <= end);

it('draws every character from at most one Inter file', () => {
  for (const style of ['normal', 'italic']) {
    const ranges = faces.filter(face => face.style === style).flatMap(face => face.ranges).sort((a, b) => a[0] - b[0]);
    for (const [index, [start]] of ranges.entries()) expect(start, `U+${start.toString(16)} in ${style}`).toBeGreaterThan(ranges[index - 1]?.[1] ?? -1);
  }
});

it('finds every letter Inter has, and asks for no file because of one it has not', () => {
  for (const style of ['normal', 'italic']) {
    const both = faces.filter(face => face.style === style);
    for (const letter of 'Aé€→⌘✓ŁğşőΩλЖяỄ') expect(both.some(inRange(letter.codePointAt(0)!)), letter).toBe(true);
    for (const letter of 'العربية٣،\u200f\u2066\u2069שלום👍❤🎉漢') expect(both.some(inRange(letter.codePointAt(0)!)), letter).toBe(false);
  }
});

it('asks early for the small upright file only', () => {
  const asked = [...layout.matchAll(/\/fonts\/[Ii]nter[\w.-]+\.woff2/g)].map(([path]) => path);
  expect(asked).toEqual([faces[0]!.url]);
  expect(faces[0]!.style).toBe('normal');
  expect(statSync(new URL(`../../public${asked[0]}`, import.meta.url)).size).toBeLessThan(90_000);
});
