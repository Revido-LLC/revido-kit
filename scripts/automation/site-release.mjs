// `plan` decides whether to ship kit.revido.co and from which commit; `verify` checks the live site afterwards.
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { planSiteRelease, siteProblems } from './policy.mjs';
import { builderFor, get, json, liveRelease, npmInfo, siteUrl } from './live.mjs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const output = (values) => {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(values).map(([key, value]) => `${key}=${value}\n`).join(''));
};
const summary = (text) => {
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
};

/** The newest commit whose Kit equals the release: HEAD while only the site changed, else the release commit. */
export function releasableCommit() {
  const release = git('log', '-1', '--format=%H', '-G^  "version":', '--', 'package.json');
  try {
    git('diff', '--quiet', release, 'HEAD', '--', 'src', 'fonts', 'eslint', 'package.json');
    return git('rev-parse', 'HEAD');
  } catch {
    return release;
  }
}

async function plan() {
  const commit = releasableCommit();
  const version = JSON.parse(git('show', `${commit}:package.json`)).version;
  const [npm, live, builder] = await Promise.all([npmInfo(), liveRelease(), builderFor(version)]);
  if (!npm) throw new Error('npm did not answer.');
  // The build of that commit must know how to record itself, or every later run would deploy it again.
  const supported = git('ls-tree', '--name-only', commit, 'scripts/automation/site-release.mjs') !== '';
  const decision = planSiteRelease({ version, commit, published: Object.hasOwn(npm.versions, version), latest: npm['dist-tags']?.latest, supported, paused: (process.env.PAUSED_TITLES ?? '').includes(commit), live, builder });
  summary(`**${decision.action}**: ${decision.reason}`);
  output({ action: decision.action, version, commit });
}

/** The build proves which npm artifact it documents; the builder must have been built from the same one. */
async function match(proofPath) {
  const proof = JSON.parse(readFileSync(proofPath, 'utf8'));
  const builder = await builderFor(proof.version);
  if (builder?.kitVersion !== proof.version || builder.kitDocsHash !== proof.docsHash) throw new Error(`The builder does not match this build of ${proof.version}. Nothing was deployed.`);
  summary(`The builder matches Kit ${proof.version}.`);
}

async function verify(version, commit) {
  let problems = [];
  // Cloudflare needs a moment to serve the new version everywhere.
  for (let attempt = 0; attempt < 6; attempt++) {
    if (attempt) await new Promise((done) => setTimeout(done, 10_000));
    const live = await liveRelease();
    const pages = await Promise.all(['/', '/docs', '/components/button', '/components/button.md', '/llms.txt'].map(async (path) => ({ path, status: (await get(siteUrl(path)))?.status ?? 0 })));
    const [manifest, health] = await Promise.all([json(siteUrl('/api/studio-manifest'), { headers: { 'X-Revido-Studio-Kit': version } }), json(siteUrl('/api/health'), { headers: { 'X-Revido-Studio-Kit': version } })]);
    // Generation can be off on purpose while only pages change, so it does not undo a deploy here.
    problems = siteProblems({ pages, release: live, latest: null, manifest, health: { ...health, generationEnabled: true } });
    if (live?.version !== version || live.commit !== commit) problems.unshift(`The live site reports ${live?.version} from ${live?.commit ?? 'an unknown commit'}.`);
    if (!problems.length) return summary(`kit.revido.co serves Kit ${version}.`);
  }
  throw new Error(`The deployed site is not healthy:\n${problems.join('\n')}`);
}

const [command, ...args] = process.argv.slice(2);
if (command === 'plan') await plan();
else if (command === 'match') await match(args[0]);
else if (command === 'verify') await verify(args[0], args[1]);
else throw new Error('Usage: site-release.mjs plan | match <kit-release.json> | verify <version> <commit>');
