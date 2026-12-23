// Fails when a committed generated file differs from what the build just wrote. Run after `pnpm build`.
import { execFileSync } from 'node:child_process';
import { GENERATED_PATHS } from './policy.mjs';

const stale = execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--', ...GENERATED_PATHS], { encoding: 'utf8' }).split('\n').filter(Boolean);
if (stale.length) {
  console.error(`Generated files are out of date:\n${stale.slice(0, 20).join('\n')}${stale.length > 20 ? `\n… and ${stale.length - 20} more` : ''}\n\nRun "pnpm check:generated", then commit the result.`);
  process.exit(1);
}
console.log('Generated files match the source.');
