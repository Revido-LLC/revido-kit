import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const ci = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const extract = (id) => ci.split(`  ${id}:\n`)[1].split(/\n  [a-z][a-z-]*:\n/)[0].match(/^    runs-on: \$\{\{ (.*) \}\}$/m)[1];
const format = (s, ...args) => s.replace(/\{(\d+)\}/g, (_, n) => String(args[Number(n)]));
const run = (id, variable, overrides = {}) => {
  const github = { event_name: 'pull_request', repository: 'Revido-LLC/revido-kit', run_id: 42, run_attempt: 2, sha: 'merge-sha', event: { pull_request: { head: { sha: 'head-sha', repo: { full_name: 'Revido-LLC/revido-kit' } } } }, ...overrides };
  return new Function('github', 'vars', 'format', 'fromJSON', `return (${extract(id)});`)(github, { CI_FAILOVER_42: variable }, format, JSON.parse);
};

test('only exact run, head and attempt admit fixed reviewed runner classes', () => {
  for (const [job, celesto, boat, blacksmith] of [['package-contract',['self-hosted','celesto-micro'],'boat','blacksmith-2vcpu-ubuntu-2404'],['package',['self-hosted','celesto-large'],'boat-large','blacksmith-4vcpu-ubuntu-2404']]) {
    assert.deepEqual(run(job, ''), celesto);
    for (const pool of [celesto[1].endsWith('large') ? 'heavy' : 'general', 'general,heavy']) {
      assert.equal(run(job, `v1:42:head-sha:2:boat:${pool}`), boat);
      assert.equal(run(job, `v1:42:head-sha:2:blacksmith:${pool}`), blacksmith);
    }
    const wrongPool = celesto[1].endsWith('large') ? 'general' : 'heavy';
    assert.deepEqual(run(job, `v1:42:head-sha:2:boat:${wrongPool}`), celesto);
    assert.deepEqual(run(job, `v1:42:head-sha:2:blacksmith:${wrongPool}`), celesto);
    for (const bad of ['v1:43:head-sha:2:boat:general', 'v1:42:wrong:2:boat:general', 'v1:42:head-sha:1:boat:general', 'v1:42:head-sha:2:ovh:general', 'v1:42:head-sha:2:boat:unknown']) assert.deepEqual(run(job, bad), celesto);
    assert.deepEqual(run(job, 'v1:42:head-sha:2:boat:general', {event: {pull_request: {head: {sha: 'head-sha', repo: {full_name: 'other/fork'}}}}}), {'package-contract':['self-hosted','celesto-micro'],'package':'boat-large'}[job]);
    assert.deepEqual(run(job, 'v1:42:head-sha:2:boat:general', {event_name: 'push'}), {'package-contract':['self-hosted','celesto-micro'],'package':'boat-large'}[job]);
  }
});
