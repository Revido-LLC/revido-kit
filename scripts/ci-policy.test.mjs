import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { classifyEvent } from './ci-policy.mjs';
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
test('forks use a credential-free hosted runner and required checks include failures', () => {
  const fork = job('fork-package');
  assert.match(fork,/runs-on: ubuntu-latest/);
  assert.match(fork,/if: github.event_name == 'pull_request'/);
  assert.match(job('package'),/if: github.event_name == 'push'/);
  assert.match(job('package-contract'),/github.event_name == 'push'/);
  assert.match(fork,/persist-credentials: false/);
  assert.doesNotMatch(fork,/secrets\.|environment:|id-token:|boat|celesto/);
  assert.match(fork,/pnpm smoke/);
  const gate = job('kit-checks');
  assert.match(gate,/always\(\)/);
  assert.match(gate,/needs\.fork-package\.result/);
  assert.match(gate,/needs\.package\.result/);
  assert.doesNotMatch(ci,/pull_request_target/);
  assert.match(job('package'),/runs-on: boat-large/);
  assert.match(job('package-contract'),/celesto-micro/);
});
test('package exports remain built and publicly distributable', () => {
  assert.equal(pkg.publishConfig.access,'public');
  assert.deepEqual(Object.keys(pkg.exports).sort(),Object.keys(pkg.publishConfig.exports).sort());
  assert.doesNotMatch(JSON.stringify(pkg.publishConfig.exports),/\.\/src\//);
});

test('required gate accepts exactly one passing validation and rejects failures', () => {
  const gate = job('kit-checks').split('        run: |\n')[1].split('\n').map(x => x.trimStart()).join('\n');
  for (const [trusted, fork, contract, status] of [
    ['success','skipped','success',0], ['success','skipped','skipped',0],
    ['skipped','success','skipped',0], ['skipped','failure','skipped',1],
    ['failure','skipped','skipped',1], ['success','skipped','failure',1],
    ['skipped','skipped','skipped',1], ['success','success','skipped',1],
  ]) {
    const result = spawnSync('sh',['-c',gate],{env:{...process.env,TRUSTED_RESULT:trusted,FORK_RESULT:fork,CONTRACT_RESULT:contract}});
    assert.equal(result.status,status,`${trusted}/${fork}/${contract}`);
  }
});
test('public publication is an explicit protected OIDC job using an exact artifact', () => {
  const release = read('.github/workflows/release.yml');
  assert.match(release,/environment: npm-public-release/);
  assert.match(release,/id-token: write/);
  assert.match(release,/actions\/download-artifact@v4/);
  assert.match(release,/release-artifact\.ts/);
  assert.match(release,/npm publish .*--ignore-scripts.*--access public.*--tag next.*--provenance/);
  assert.match(release,/runs-on: boat-large/);
  assert.match(release,/runs-on: ubuntu-latest/);
});
test('release validates the exact packed tarball that it uploads', () => {
  const release = read('.github/workflows/release.yml');
  const pack = release.indexOf('pnpm pack --pack-destination');
  const smoke = release.indexOf('pnpm smoke --no-browser --tarball');
  const upload = release.indexOf('actions/upload-artifact@v4');
  assert.ok(pack >= 0 && smoke > pack && upload > smoke);
  assert.match(release, /pnpm smoke --no-browser --tarball "\$ARTIFACT_PATH"/);
});
