// Looks at kit.revido.co the way a visitor and an agent do. Prints problems as Markdown; exits 0 either way.
import { appendFileSync, writeFileSync } from 'node:fs';
import { siteProblems } from './policy.mjs';
import { get, json, liveRelease, npmInfo, siteUrl, starterPackage } from './live.mjs';

const paths = ['/', '/components', '/components/button', '/components/button.md', '/docs', '/examples', '/build', '/llms.txt', '/llms-full.txt', '/search-index.json', '/sitemap.xml'];
const [pages, release, npm, manifest, health, starter] = await Promise.all([
  Promise.all(paths.map(async (path) => ({ path, status: (await get(siteUrl(path)))?.status ?? 0 }))),
  liveRelease(), npmInfo(), json(siteUrl('/api/studio-manifest')), json(siteUrl('/api/health')),
  starterPackage(),
]);
const problems = siteProblems({ pages, release, latest: npm?.['dist-tags']?.latest, manifest, health, starter });
const body = problems.length ? `The scheduled check of kit.revido.co found:\n\n${problems.map((problem) => `- ${problem}`).join('\n')}\n\nThis issue closes itself when the site is healthy again.\n` : '';
console.log(body || 'kit.revido.co is healthy.');
writeFileSync('site-problems.md', body);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `healthy=${problems.length === 0}\n`);
