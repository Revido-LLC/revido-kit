// Reads NUL-separated changed paths from stdin (`git diff -z --name-only`) and prints
// `kit=<bool>` and `site=<bool>` lines for $GITHUB_OUTPUT. See classifyChanges.
import { readFileSync } from 'node:fs';
import { classifyChanges } from './ci-policy.mjs';

const { kit, site } = classifyChanges(readFileSync(0, 'utf8').split('\0'));
console.log(`kit=${kit}`);
console.log(`site=${site}`);
