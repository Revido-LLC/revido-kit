import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const pkg = JSON.parse(read('package.json'));
const ci = read('.github/workflows/ci.yml');
const release = read('.github/workflows/release.yml');
const job = (workflow, name) => workflow.split("\njobs:\n")[1]?.split(`  ${name}:\n`)[1]?.split(/\n  [a-z][a-z-]*:\n/)[0];
const forkGuard = "github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository";

test('the standalone package cannot publish publicly or resolve a monorepo dependency', () => {
  assert.equal(pkg.publishConfig.access, 'restricted');
  assert.equal(pkg.publishConfig.registry, 'https://registry.npmjs.org');
  assert.equal(pkg.repository.url, 'https://github.com/Revido-LLC/revido-kit.git');
  for (const dependencies of [pkg.dependencies, pkg.peerDependencies, pkg.devDependencies]) {
    assert.doesNotMatch(JSON.stringify(dependencies), /workspace:|link:/);
  }
  assert.doesNotMatch(read('tsconfig.json'), /@revido\/tsconfig/);
});

test('all package entry points have corresponding built distribution exports', () => {
  assert.deepEqual(Object.keys(pkg.exports).sort(), Object.keys(pkg.publishConfig.exports).sort());
  assert.doesNotMatch(JSON.stringify(pkg.publishConfig.exports), /\.\/src\//);
  for (const peer of ['next', ...Object.keys(pkg.peerDependencies).filter((name) => name.startsWith('@tiptap/'))]) {
    assert.equal(pkg.peerDependenciesMeta[peer].optional, true, peer);
  }
});

test('Micro validates real package contracts without installing or building dependencies', () => {
  const contract = job(ci, 'package-contract');
  assert.ok(contract);
  assert.match(contract, /runs-on: \[self-hosted, celesto-micro\]/);
  assert.ok(contract.includes(`if: vars.CI_CELESTO_ENABLED == 'true' && (${forkGuard})`));
  assert.match(contract, /persist-credentials: false/);
  assert.match(contract, /run: node --test scripts\/ci-policy.test.mjs/);
  assert.doesNotMatch(contract, /pnpm |npm (install|ci)|celesto-(memory|large)/);
});

test('heavy package and release validation use Boat, and forks get no private runner', () => {
  const heavy = job(ci, 'package');
  assert.ok(heavy);
  assert.match(heavy, /runs-on: boat-large/);
  assert.ok(heavy.includes(forkGuard));
  assert.match(heavy, /node --test scripts\/ci-policy.test.mjs/);
  assert.match(heavy, /pnpm test/);
  assert.match(heavy, /pnpm smoke/);
  assert.match(job(release, 'version'), /runs-on: boat\n/);
  assert.match(job(release, 'publish'), /runs-on: boat-large/);
  assert.doesNotMatch(ci + release, /runs-on: ubuntu|celesto-memory|celesto-large/);
});

test('release remains manual and restricted with bounded, cancellable PR checks', () => {
  assert.match(release, /workflow_dispatch:/);
  assert.doesNotMatch(release, /\n  (push|pull_request|schedule):/);
  assert.match(release, /pnpm publish --access restricted/);
  assert.match(release, /environment: npm-private-release/);
  assert.match(ci, /cancel-in-progress: true/);
  assert.match(ci, /push:\n    branches: \[main\]/);
  for (const body of [job(ci, 'package-contract'), job(ci, 'package'), job(release, 'version'), job(release, 'publish')]) {
    assert.match(body, /timeout-minutes: \d+/);
  }
});
