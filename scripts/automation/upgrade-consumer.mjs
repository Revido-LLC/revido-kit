// Runs inside a consumer checkout: moves its exact @revido/kit pin to npm's `latest` and refreshes the lockfile.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { npmInfo } from './live.mjs';

const newer = (a, b) => {
  const [left, right] = [a, b].map((version) => version.split('.').map(Number));
  const index = left.findIndex((part, position) => part !== right[position]);
  return index >= 0 && left[index] > right[index];
};

/** The new package.json text, or null when there is nothing to do. Only an exact, older pin is moved, together
 * with any override that repeats it. */
export function movePin(source, to) {
  const { dependencies, devDependencies } = JSON.parse(source);
  const from = dependencies?.['@revido/kit'] ?? devDependencies?.['@revido/kit'];
  if (!from) throw new Error('This repository does not depend on @revido/kit.');
  if (!/^\d+\.\d+\.\d+$/.test(from)) throw new Error(`Expected an exact version, found "${from}".`);
  return newer(to, from) ? { from, source: source.replace(/("@revido\/kit":\s*")([^"]+)(")/g, (entry, key, pin, end) => (pin === from ? `${key}${to}${end}` : entry)) } : null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const to = (await npmInfo())?.['dist-tags']?.latest;
  if (!to) throw new Error('npm did not answer.');
  const moved = movePin(readFileSync('package.json', 'utf8'), to);
  if (!moved) console.log(`Already on ${to}.`);
  else {
    writeFileSync('package.json', moved.source);
    // Lockfile only and no scripts: the consumer's own checks install and judge the result.
    if (existsSync('pnpm-lock.yaml')) execFileSync('pnpm', ['install', '--lockfile-only', '--ignore-scripts', '--no-frozen-lockfile'], { stdio: 'inherit' });
    else if (existsSync('package-lock.json')) execFileSync('npm', ['install', '--package-lock-only', '--ignore-scripts'], { stdio: 'inherit' });
    else throw new Error('No pnpm or npm lockfile found.');
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `from=${moved.from}\nto=${to}\n`);
  }
}
