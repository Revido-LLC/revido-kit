import {readFileSync} from 'node:fs';
import {expect, it} from 'vitest';
import {inOrder, installKit, MANAGERS, runKit, SET_UP} from './commands';
import {asPage} from './first-screen-code';

it('shows the code of the first screen as a page of its own', () => {
  const source = readFileSync(new URL('./first-screen.tsx', import.meta.url), 'utf8');
  const page = asPage(source);
  expect(page).toContain('<main className="flex flex-col gap-6 p-6">');
  expect(page).toMatch(/<\/main>\s*\);\s*\}$/);
  expect(page).toContain('<SectionHeading level={1}');
  expect(page.split('\n')).toHaveLength(source.trimEnd().split('\n').length);
  expect(page).not.toMatch(/<\/?div/);
});

it('pins the same release with every package manager, and runs the setup after it', () => {
  const commands = inOrder(installKit('1.2.3'), runKit('init'));
  for (const manager of MANAGERS) {
    const [install, init] = commands[manager].split('\n');
    expect(install).toMatch(new RegExp(`^${manager} .*@revido/kit@1\\.2\\.3`));
    expect(install).toMatch(/--(?:save-)?exact/);
    expect(init).toMatch(/(?:revido|@revido\/kit) init$/);
  }
});

it('sets up an app that does not have the Kit yet with one line, which never needs the installed command', () => {
  for (const manager of MANAGERS) expect(SET_UP[manager]).toMatch(/^(npx|pnpm dlx|bunx) @revido\/kit init$/);
});
