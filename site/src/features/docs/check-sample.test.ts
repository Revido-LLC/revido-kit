import {mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {afterAll, expect, it} from 'vitest';
import {runCli} from '../../../../src/cli/index';
import {CHECK_RESULT, CHECKED_APP} from './check-sample';

const app = realpathSync(mkdtempSync(join(tmpdir(), 'check-sample-')));
afterAll(() => rmSync(app, {recursive: true}));

it('the check result in the quickstart is a whole, real run on a small app', async () => {
  symlinkSync(join(process.cwd(), 'node_modules'), join(app, 'node_modules'));
  for (const [file, text] of Object.entries(CHECKED_APP)) {
    mkdirSync(dirname(join(app, file)), {recursive: true});
    writeFileSync(join(app, file), text);
  }
  const out: string[] = [];
  await runCli(['check', '--cwd', app], {out: text => {out.push(text);}, err: () => {}});
  expect(out.join('\n').trim().replace(/^Revido Kit \S+ check\n\n/, '')).toBe(CHECK_RESULT);
}, 60_000);
