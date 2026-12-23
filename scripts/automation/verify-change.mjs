// Reads NUL-separated paths from stdin and fails if automation of this kind may not change one of them.
// `verify-change.mjs release <base>` also requires that package.json only changed its version. It reads the staged
// package.json, because maintenance never writes a patch to the working tree before it is judged.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { forbiddenPaths, onlyVersionChanged } from './policy.mjs';

const [kind, base = 'HEAD'] = process.argv.slice(2);
const paths = readFileSync(0, 'utf8').split('\0').filter(Boolean);
const forbidden = forbiddenPaths(kind, paths);
if (!paths.length) throw new Error('The change is empty.');
if (forbidden.length) throw new Error(`A ${kind} change may not touch: ${forbidden.join(', ')}`);
if (paths.includes('package.json') && !onlyVersionChanged(execFileSync('git', ['show', `${base}:package.json`], { encoding: 'utf8' }), execFileSync('git', ['show', ':package.json'], { encoding: 'utf8' }))) throw new Error('A release may only change the version in package.json.');
console.log(`${paths.length} files, all allowed for ${kind}.`);
