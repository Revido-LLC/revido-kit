import {expect, it} from 'vitest';
import {highlight, type Language} from './highlight';

const kinds = (code: string, language: Language) => highlight(code, language).flat().filter(token => token.kind).map(({text, kind}) => `${kind} ${text}`);

it('gives back exactly the sample it got', () => {
  for (const [language, code] of [
    ['tsx', 'const a = `x\ny`; // done\n\nreturn <Button onPress={() => go("/a//b")}>Save</Button>;'],
    ['css', '/* src/app/globals.css */\n@import "tailwindcss";\n'],
    ['bash', 'npm install --save-exact @revido/kit\nnpx @revido/kit init'],
    ['html', '<a href="https://kit.revido.co"><img alt="" /></a>'],
    ['text', 'Score 80 of 100\n\n  Found'],
  ] as const) expect(highlight(code, language).map(line => line.map(token => token.text).join('')).join('\n')).toBe(code);
});

it('tells a component from a type argument, and a link in a string from a comment', () => {
  expect(kinds('useState<string>("https://a.b")', 'tsx')).toEqual(['string "https://a.b"']);
  expect(kinds('<Button size="lg">Save</Button>', 'tsx')).toEqual(['tag <Button', 'name size', 'string "lg"', 'tag </Button>']);
});

it('colors commands, flags and packages', () => {
  expect(kinds('npm install --save-exact @revido/kit@0.43.1', 'bash')).toEqual(['call npm', 'name --save-exact', 'string @revido/kit@0.43.1']);
});
