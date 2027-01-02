import {mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterAll, describe, expect, it} from 'vitest';
import {runCli} from '../../../../../src/cli/index';
import {DRAFT, FILE, FINDINGS, FIRST_PROMPT, REPAIRED, REPAIRS, SCORES, UPGRADE_OUTPUT} from './agent-sample';

const app = mkdtempSync(join(tmpdir(), 'agent-sample-'));
afterAll(() => rmSync(app, {recursive: true}));
mkdirSync(join(app, 'src'));
symlinkSync(join(process.cwd(), 'node_modules'), join(app, 'node_modules'));
writeFileSync(join(app, 'package.json'), '{"name":"sample","type":"module"}');
writeFileSync(join(app, 'src/index.css'), '@import "tailwindcss";\n@import "@revido/kit/css";\n');

async function run(...args: string[]) {
  const out: string[] = [];
  await runCli([...args, '--cwd', app], {out: text => {out.push(text);}, err: () => {}});
  return out.join('\n');
}
async function check(source: string) {
  writeFileSync(join(app, FILE), source);
  return JSON.parse(await run('check', '--json')) as {score: number; findings: {line: number; rule: string; message: string}[]};
}

describe('the agent sample is a real run of the Kit tools', () => {
  it('shows every finding of the first draft, word for word', async () => {
    const {score, findings} = await check(DRAFT);
    expect(score).toBe(SCORES.draft);
    expect(findings.map(({line, rule, message}) => ({line, rule, message}))).toEqual(FINDINGS);
  }, 60_000);

  it('shows what the upgrade repairs, and only the agent changes the rest', async () => {
    writeFileSync(join(app, FILE), DRAFT);
    const output = await run('upgrade');
    for (const line of UPGRADE_OUTPUT) expect(output).toContain(line);
    const upgraded = readFileSync(join(app, FILE), 'utf8');
    expect((await check(upgraded)).score).toBe(SCORES.upgraded);
    const [first, second, last] = [DRAFT, upgraded, REPAIRED].map(text => text.split('\n'));
    const inView = (line: number) => line >= 11;
    const byUpgrade = second!.flatMap((text, index) => text === first![index] || !inView(index + 1) ? [] : [index + 1]);
    const byAgent = last!.flatMap((text, index) => second!.includes(text) || !inView(index + 1) ? [] : [index + 1]);
    expect(byUpgrade).toEqual(REPAIRS.filter(({by}) => by === 'upgrade').map(({line}) => line));
    expect(byAgent).toEqual(REPAIRS.filter(({by}) => by === 'agent').map(({line}) => line));
  }, 60_000);

  it('runs the repaired file on the page, with nothing left to fix', async () => {
    expect(readFileSync(new URL('./sample/invoices.tsx', import.meta.url), 'utf8')).toBe(REPAIRED);
    expect(await check(REPAIRED)).toMatchObject({score: SCORES.repaired, findings: []});
  }, 60_000);

  it('names only commands that the CLI has', async () => {
    const help = await run('help');
    for (const [, command] of FIRST_PROMPT.matchAll(/npx @revido\/kit (\w+)/g)) expect(help).toMatch(new RegExp(`^  ${command}\\b`, 'm'));
  });
});
