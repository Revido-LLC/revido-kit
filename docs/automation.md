# Automation

What runs by itself, what it may change, and what an owner must switch on. Everything below is **off** until its
repository variable is set, so merging these files changes nothing.

GitHub runs scheduled workflows from the default branch, `main`. They start after this change is promoted to `main`.

## What happens

| Workflow | When | What it does | Needs a person |
|---|---|---|---|
| `ci.yml` | Pull requests with `merge-ready`, pushes, automation branches | All checks. Fails when a committed generated file is out of date. | No |
| `maintenance.yml` | Weekdays, and on a `merge-ready` pull request | Rebuilds the docs. On a pull request it commits the refreshed files to that branch; on `staging` it opens a pull request. | No |
| `maintenance.yml` | Tuesdays | When changesets are pending, opens the release pull request with the version, changelog and docs. | No |
| `automation-merge.yml` | After the checks pass on those two branches | Merges them if they contain only the files `scripts/automation/policy.mjs` allows. After a release merge it starts `release.yml`. | No |
| `release.yml` | After a release merge, or by hand | Tests the package again. After a release merge it stages it on npm; by hand it publishes it as `latest`. | **After a release merge: a maintainer approves it on npm, then moves `latest`** ([releases](releases.md)) |
| `site-release.yml` | Every 6 hours | Ships kit.revido.co once npm installs the version by default and the builder serves it. Checks the live site; if it is unhealthy, rolls back and pauses that commit with an issue. Then opens the pull request that promotes `staging` to `main`. | Merge that pull request |
| `site-monitor.yml` | Every 6 hours | Checks pages, versions, the builder, generation and the Kit version in the public starter. Keeps one issue open while something is wrong and closes it afterwards. | No |
| `evals.yml` | Monthly | Asks an agent to build nine screens with the packed Kit and grades them. Fails below 70%. | No |
| `consumer-upgrades.yml` | Wednesdays | Opens an upgrade pull request in every listed app. | Review and merge |

The path from a merged feature to a live site is: changeset, Tuesday's release pull request, automatic merge, npm
approval and the `latest` tag, the builder's own release, then the site. The release waits at the first step that is not ready and says why
in the run summary.

## Which docs update themselves

`pnpm build` writes all of these from the source. `pnpm check:generated` proves the committed copies are current.

- component pages, `llms.txt`, `llms-full.txt`, the search index, the manifest and the registry
- the component picker and every `kitVersion` in the skill that ships with the package
- the message-key table in `LOCALIZATION.md`
- the site's preview map

Written by hand, and kept honest by tests: each component's `*.examples.tsx` (its description, when to use it, and
examples), `README.md`, `CONTRIBUTING.md` and the changesets.

## Switch it on

In **Settings → Secrets and variables → Actions → Variables**:

| Variable | Value | Turns on |
|---|---|---|
| `KIT_AUTOMATION` | `true` | Docs refresh, release pull requests, automatic merge, the site monitor |
| `KIT_SITE_DEPLOY` | `true` | Site releases |
| `KIT_EVALS` | `true` | Monthly agent evals (spends model usage) |
| `KIT_CONSUMER_REPOS` | `["Revido-LLC/some-app"]` | Upgrade pull requests in those repositories |
| `STUDIO_ROUTE_VERSIONS` | JSON, see [releases](releases.md) | Optional: routes older tabs to the previous builder during a cutover |

Also needed:

1. `KIT_AUTOMATION`: **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**.
   Approval is not used; GitHub has one switch for both.
2. `KIT_SITE_DEPLOY`: an environment `kit-site-production`, limited to `main`, with the secret
   `CLOUDFLARE_API_TOKEN` (permission: Workers Scripts edit, on this account only). Add required reviewers there if
   a person should confirm each deploy.
3. `KIT_EVALS`: an environment `kit-evals`, limited to `main`, with the secret `ANTHROPIC_API_KEY`. Set a spending limit on that key.
4. `KIT_CONSUMER_REPOS`: an environment `kit-consumers`, limited to `main`, with the secret `KIT_CONSUMER_TOKEN`: a
   fine-grained token with contents and pull-request write access to the listed repositories only.

Setting a variable back to anything else stops that part at once.

Site releases start with the first Kit release that contains this automation; until then they report "wait".

## Safety

- Jobs that install or build packages have a read-only token and no secrets. They pass on a patch or an export, and a
  separate job that runs no package code checks it and acts. The patch is judged before any of it reaches that job's
  files.
- Two jobs hold a secret beside installed tools, the site deploy and the evals. Only the steps that need the secret see it.
- Automatic merges are limited to generated files, and for a release to the version, `CHANGELOG.md` and the used
  changesets. A release packs exactly the commit that was merged; if `staging` moved meanwhile, it stops. A dependency, source, script or workflow change always needs a person.
- The merge policy is read from `staging`, so a branch cannot loosen the rules it is judged by.
- Nothing here can approve an npm release, move npm's `latest` tag, or change the builder.

## By hand

```sh
gh workflow run maintenance.yml -f kind=generated
gh workflow run maintenance.yml -f kind=release
gh workflow run site-release.yml
gh workflow run evals.yml -f only=03,05
node scripts/automation/site-monitor.mjs        # read-only
node scripts/automation/site-release.mjs plan   # read-only
```
