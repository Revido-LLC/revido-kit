import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import { classifyChanges, classifyEvent } from './ci-policy.mjs';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const ci = read('.github/workflows/ci.yml');
const pkg = JSON.parse(read('package.json'));
const job = (name) => ci.split('\njobs:\n')[1]?.split(`  ${name}:\n`)[1]?.split(/\n  [a-z][a-z-]*:\n/)[0];
const repo = 'Revido-LLC/revido-kit';
test('event classification rejects privileged unknown events and isolates forks', () => {
  assert.equal(classifyEvent({eventName:'pull_request',repository:repo,headRepository:repo,ref:'refs/pull/1/merge'}),'trusted');
  assert.equal(classifyEvent({eventName:'pull_request',repository:repo,headRepository:'another/fork',ref:'refs/pull/1/merge'}),'fork');
  assert.equal(classifyEvent({eventName:'pull_request',repository:repo,ref:'refs/pull/1/merge'}),'blocked');
  assert.equal(classifyEvent({eventName:'pull_request_target',repository:repo,ref:'refs/heads/staging'}),'blocked');
  assert.equal(classifyEvent({eventName:'push',repository:repo,ref:'refs/heads/staging'}),'trusted');
  assert.equal(classifyEvent({eventName:'push',repository:repo,ref:'refs/heads/other'}),'blocked');
});
const prJobs = ['changes', 'pr-kit-static', 'pr-kit-test', 'pr-kit-smoke', 'pr-kit-e2e'];
test('pull-request jobs use credential-free hosted runners and never touch private ones', () => {
  for (const name of prJobs) {
    const body = job(name);
    assert.ok(body, `${name} exists`);
    assert.match(body,/runs-on: ubuntu-24\.04/,name);
    assert.match(body,name === 'changes' ? /if: github\.event_name == 'workflow_dispatch' \|\| \(github\.event_name == 'pull_request' && / : /if: github\.event_name != 'push' && needs\.changes\.outputs\.kit == 'true'/,name);
    assert.match(body,/persist-credentials: false/,name);
    assert.doesNotMatch(body,/secrets\.|environment:|id-token:|boat|celesto|self-hosted/,name);
  }
  assert.match(job('package'),/if: github.event_name == 'push'/);
  assert.match(job('package-contract'),/github.event_name == 'push'/);
  assert.match(job('package'),/runs-on: \[self-hosted, celesto-large\]/);
  assert.match(job('package-contract'),/celesto-micro/);
  assert.doesNotMatch(ci,/pull_request_target/);
});
test('pull requests keep every Kit check, now split across parallel jobs', () => {
  assert.match(job('pr-kit-static'),/node --test scripts\/ci-policy\.test\.mjs/);
  // Stale generated docs reached the published package once; both gates now compare them with a fresh build.
  for (const name of ['pr-kit-static','package']) assert.match(job(name),/pnpm check:generated/,name);
  for (const command of ['pnpm typecheck','pnpm --filter @revido-kit/playground build']) assert.ok(job('pr-kit-static').includes(command),command);
  assert.match(job('pr-kit-smoke'),/pnpm smoke/);
  // These jobs are sharded; every shard in the command must be in the matrix or tests silently go unrun.
  const test = job('pr-kit-test');
  // Sharding calls vitest directly (pnpm rejects --shard), so `pnpm test` must stay plain `vitest run`.
  assert.equal(pkg.scripts.test,'vitest run');
  const e2e = job('pr-kit-e2e');
  for (const [body, command] of [[test,/pnpm exec vitest run --shard=\$\{\{ matrix\.shard \}\}\/(\d+)/],[e2e,/pnpm exec playwright test -c e2e\/playwright\.config\.ts --forbid-only --shard=\$\{\{ matrix\.shard \}\}\/(\d+)/],
    [job('site'),/pnpm --filter @revido-kit\/site exec playwright test --forbid-only --shard=\$\{\{ matrix\.shard \}\}\/(\d+)/]]) {
    const total = Number(command.exec(body)?.[1]);
    const shards = (/shard: \[([^\]]+)\]/.exec(body)?.[1] ?? '').split(',').map(Number);
    assert.ok(total >= 2);
    assert.deepEqual(shards,Array.from({length:total},(_, i)=>i+1));
    assert.match(body,/fail-fast: false/);
  }
  // Every browser test runs: a list of files once left new ones out unnoticed.
  assert.match(read('e2e/playwright.config.ts'),/testMatch: "\*\.spec\.ts"/);
});
test('browser jobs use the Playwright image that matches the pinned Playwright version', () => {
  const version = (pkg.devDependencies ?? {})['@playwright/test'];
  assert.match(version,/^\d+\.\d+\.\d+$/);
  assert.equal(JSON.parse(read('site/package.json')).devDependencies['@playwright/test'],version);
  for (const name of ['pr-kit-smoke','pr-kit-e2e','site']) {
    const body = job(name);
    assert.ok(body.includes(`image: mcr.microsoft.com/playwright:v${version}-noble`),`${name} image tracks Playwright ${version}`);
    assert.match(body,/runs-on: ubuntu-24\.04/,name);
    assert.doesNotMatch(body,/playwright install/,name);
  }
});
test('site checks run on an isolated hosted runner and gate Kit checks', () => {
  const site = job('site');
  assert.match(site,/runs-on: ubuntu-24\.04/);
  assert.match(site,/persist-credentials: false/);
  assert.doesNotMatch(site,/secrets\.|environment:|id-token:|boat|celesto/);
  assert.match(site,/pnpm install --frozen-lockfile/);
  for (const command of ['test','typecheck','lint','build']) assert.match(site,new RegExp(`pnpm --filter @revido-kit/site ${command}\\n`));
  // These need one run, not one per shard.
  for (const command of ['test','typecheck','lint']) assert.ok(site.includes(`- if: matrix.shard == 1\n        run: pnpm --filter @revido-kit/site ${command}\n`),command);
  // Always runs after a push; on a pull request only when the change touches the site or the Kit.
  assert.match(site,/github\.event_name == 'push' \|\| needs\.changes\.outputs\.site == 'true'/);
  assert.match(job('kit-checks'),/needs\.site\.result/);
});
test('a change decides which checks it needs, failing open to more checks', () => {
  assert.deepEqual(classifyChanges(['site/src/app/page.tsx','site/public/_headers']),{kit:false,site:true});
  assert.deepEqual(classifyChanges(['docs/releases.md','docs/superpowers/specs/x.md']),{kit:false,site:false});
  for (const path of ['src/components/button.tsx','scripts/smoke.ts','package.json','pnpm-lock.yaml','.github/workflows/ci.yml','CHAT.md','LOCALIZATION.md','README.md','playground/src/main.tsx'])
    assert.deepEqual(classifyChanges([path]),{kit:true,site:true},path);
  assert.deepEqual(classifyChanges(['docs/a.md','site/x.ts']),{kit:false,site:true});
  assert.deepEqual(classifyChanges(['docs/a.md','site/x.ts','src/y.ts']),{kit:true,site:true});
  assert.deepEqual(classifyChanges([]),{kit:true,site:true});
  assert.deepEqual(classifyChanges(['']),{kit:true,site:true});
  assert.deepEqual(classifyChanges(['sitemap.xml']),{kit:true,site:true},'a path merely starting with "site" is not site/');
  assert.deepEqual(classifyChanges(['docs-extra/a.md']),{kit:true,site:true},'a path merely starting with "docs" is not docs/');
});
test('routine pull requests run no validation until merge-ready is requested', () => {
  const gate = "contains(github.event.pull_request.labels.*.name, 'merge-ready')"
  const evaluate = (expression, { event = 'pull_request', base = 'staging', labels = [], fork = false } = {}) => runInNewContext(
    expression.replace(
      /github\.event\.pull_request\.labels\.\*\.name/g,
      '(github.event.pull_request.labels ?? []).map((label) => label.name)',
    ),
    {
      always: () => true,
      contains: (list, value) => list.includes(value),
      github: {
        event_name: event,
        base_ref: base,
        repository: repo,
        event: { pull_request: { labels: labels.map((name) => ({ name })), head: { repo: { full_name: fork ? 'another/fork' : repo } } } },
      },
    },
  )
  const changes = /^\s+if: (.+)$/m.exec(job('changes'))[1]
  const gateJob = /^\s+if: (.+)$/m.exec(job('kit-checks'))[1]
  assert.ok(changes.includes(gate), 'changes is gated on merge-ready')
  // main is the default branch here: there is no promotion PR to exempt.
  assert.ok(!changes.includes("github.base_ref == 'main'"), 'no main exemption')
  assert.equal(evaluate(changes), false, 'an unlabeled PR runs no validation')
  assert.equal(evaluate(changes, { labels: ['merge-ready'] }), true, 'a labeled PR validates')
  assert.equal(evaluate(changes, { fork: true }), true, 'a fork PR keeps its behavior')
  assert.equal(evaluate(changes, { event: 'push' }), false, 'changes never runs for a push')
  assert.equal(evaluate(changes, { event: 'workflow_dispatch' }), true, 'a branch pushed by automation can be validated')
  // A skipped required check counts as satisfied, so the aggregate must RUN
  // and fail for an unrequested merge.
  assert.equal(evaluate(gateJob, { event: 'push' }), true, 'pushes are not gated')
  const checks = job('kit-checks')
  assert.ok(checks.includes('Require a merge request'), 'the aggregate fails an unrequested merge')
  assert.ok(checks.includes("!contains(github.event.pull_request.labels.*.name, 'merge-ready')"))
  assert.ok(checks.includes('exit 1'))
});
test('required gate passes only when every job this change needs passed', () => {
  // Only the aggregate script itself: the gate step that follows it is YAML, not shell.
  const gate = job('kit-checks').split('        run: |\n')[1].split('\n      - name:')[0].split('\n').map(x => x.trimStart()).join('\n');
  const S = 'success', K = 'skipped', F = 'failure';
  // [name, event, changes, needKit, needSite, trusted, contract, static, test, smoke, site, expected exit status, e2e]
  const push = (name, trusted, contract, st, te, sm, site, status, e2e = K) => [name,'push',K,'','',trusted,contract,st,te,sm,site,status,e2e];
  const pr = (name, changes, needKit, needSite, st, te, sm, site, status, trusted = K, contract = K, e2e = needKit === 'true' ? S : K) => [name,'pull_request',changes,needKit,needSite,trusted,contract,st,te,sm,site,status,e2e];
  for (const [name, event, changes, needKit, needSite, trusted, contract, st, te, sm, site, status, e2e] of [
    push('push passes on the trusted runner', S, S, K, K, K, S, 0),
    push('push passes without the opt-in contract job', S, K, K, K, K, S, 0),
    push('push fails when the trusted job fails', F, K, K, K, K, S, 1),
    push('push fails when the contract job fails', S, F, K, K, K, S, 1),
    push('push fails when the site fails', S, K, K, K, K, F, 1),
    push('push fails when the site is skipped', S, K, K, K, K, K, 1),
    push('push fails if a PR-only job ran', S, K, S, K, K, S, 1),
    push('push fails if the trusted job was skipped', K, K, K, K, K, S, 1),
    push('push fails if the PR-only browser job ran', S, K, K, K, K, S, 1, S),
    pr('PR touching the Kit fails when a browser test fails', S, 'true', 'true', S, S, S, S, 1, K, K, F),
    pr('PR touching the Kit fails if the browser tests were skipped', S, 'true', 'true', S, S, S, S, 1, K, K, K),
    pr('PR touching the Kit passes when everything passes', S, 'true', 'true', S, S, S, S, 0),
    pr('PR touching the Kit fails when a test shard fails', S, 'true', 'true', S, F, S, S, 1),
    pr('PR touching the Kit fails when smoke fails', S, 'true', 'true', S, S, F, S, 1),
    pr('PR touching the Kit fails when static checks fail', S, 'true', 'true', F, S, S, S, 1),
    pr('PR touching the Kit fails when the site fails', S, 'true', 'true', S, S, S, F, 1),
    pr('PR touching the Kit fails if a needed job was skipped', S, 'true', 'true', S, K, S, S, 1),
    pr('PR touching the Kit fails if a needed job was cancelled', S, 'true', 'true', S, S, 'cancelled', S, 1),
    pr('PR touching the Kit fails if the site was skipped', S, 'true', 'true', S, S, S, K, 1),
    pr('site-only PR passes with the Kit jobs skipped', S, 'false', 'true', K, K, K, S, 0),
    pr('site-only PR fails when the site fails', S, 'false', 'true', K, K, K, F, 1),
    pr('site-only PR fails if the site was skipped', S, 'false', 'true', K, K, K, K, 1),
    pr('docs-only PR passes with everything skipped', S, 'false', 'false', K, K, K, K, 0),
    pr('a job that was not needed may still pass', S, 'false', 'false', S, K, K, K, 0),
    pr('a job that was not needed still fails the gate if it fails', S, 'false', 'false', F, K, K, K, 1),
    ['dispatched checks pass when everything passes','workflow_dispatch',S,'true','true',K,K,S,S,S,S,0,S],
    ['dispatched checks fail when a shard fails','workflow_dispatch',S,'true','true',K,K,S,F,S,S,1,S],
    pr('PR fails when change detection fails', F, 'true', 'true', S, S, S, S, 1),
    pr('PR fails when change detection was skipped', K, 'true', 'true', S, S, S, S, 1),
    pr('PR fails if a push-only job ran', S, 'true', 'true', S, S, S, S, 1, S),
    pr('PR fails if the contract job ran', S, 'true', 'true', S, S, S, S, 1, K, S),
  ]) {
    const result = spawnSync('sh',['-c',gate],{env:{...process.env,EVENT:event,CHANGES_RESULT:changes,NEED_KIT:needKit,NEED_SITE:needSite,TRUSTED_RESULT:trusted,CONTRACT_RESULT:contract,STATIC_RESULT:st,TEST_RESULT:te,SMOKE_RESULT:sm,E2E_RESULT:e2e,SITE_RESULT:site}});
    assert.equal(result.status,status,name);
  }
});
test('package exports remain built and publicly distributable', () => {
  assert.equal(pkg.publishConfig.access,'public');
  assert.deepEqual(Object.keys(pkg.exports).sort(),Object.keys(pkg.publishConfig.exports).sort());
  assert.doesNotMatch(JSON.stringify(pkg.publishConfig.exports),/\.\/src\//);
});

test('public publication is an explicit protected OIDC job using an exact artifact', () => {
  const release = read('.github/workflows/release.yml');
  assert.match(release,/environment: npm-public-release/);
  assert.match(release,/id-token: write/);
  assert.match(release,/actions\/download-artifact@v4/);
  assert.match(release,/release-artifact\.ts/);
  // validate runs the publish job's verifier too, so a dry run proves the artifact passes it.
  assert.equal(release.match(/scripts\/release-artifact\.ts" "\$ARTIFACT_PATH"/g)?.length, 2);
  // By hand it goes straight to latest (the owner's choice, 2026-12-31); `staged` waits for an approval. --provenance fails (E422) while the repo is private.
  assert.match(release,/npm publish .*--ignore-scripts.*--access public.*--tag latest/);
  assert.match(release,/npm stage publish .*--ignore-scripts.*--access public.*--tag next/);
  // An unattended release merge never publishes by itself, also when the merge workflow on main is older than this one.
  assert.match(release,/STAGED: \$\{\{ inputs\.staged \|\| github\.actor == 'github-actions\[bot\]' \}\}/);
  assert.match(read('.github/workflows/automation-merge.yml'),/gh workflow run release\.yml .*-f staged=true/);
  // Only the protected publish job, only after the check that the version is newer than latest.
  assert.ok(release.indexOf('is not newer than latest') > release.indexOf('environment: npm-public-release'));
  assert.ok(release.indexOf('if ! npm publish ') > release.indexOf('is not newer than latest'));
  assert.equal(release.match(/npm publish "/g)?.length, 1);
  // The access test may only send the version that npm already has.
  assert.match(release,/npm pack @revido\/kit@latest[^]*npm publish \.\/revido-kit-\*\.tgz --force/);
  assert.equal(release.match(/--force/g)?.length, 2);
  assert.doesNotMatch(release,/^\s*npm [^\n#]*--provenance/m);
  assert.match(release,/npm install --global npm@12\.2\.2/);
  // npm 12.2.2 engines: ^22.22.2 || ^24.15.0 || >=26. The publish job pins a matching Node and checks it before installing npm.
  assert.match(release,/node-version: '24\.15\.0'/);
  assert.match(release,/outside npm 12\.2\.2 engines/);
  assert.match(release,/test "\$\(npm --version\)" = 12\.2\.2/);
  assert.match(release,/runs-on: \[self-hosted, celesto-large\]/);
  assert.match(release,/runs-on: ubuntu-latest/);
});
test('release validates the exact packed tarball that it uploads', () => {
  const release = read('.github/workflows/release.yml');
  const pack = release.indexOf('pnpm pack --pack-destination');
  const smoke = release.indexOf('pnpm smoke --tarball');
  const upload = release.indexOf('actions/upload-artifact@v4');
  assert.ok(pack >= 0 && smoke > pack && upload > smoke);
  assert.match(release, /pnpm smoke --tarball "\$ARTIFACT_PATH"/);
});
