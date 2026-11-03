# Releases and consumer upgrades

The repository is private. The package is prepared for restricted npm publication;
no public repository or package is authorized. Keep `publishConfig.access` set to
`restricted`. Publishing requires an npm organization with private package support,
a token permitted to publish `@revido-llc/kit`, and the `NPM_TOKEN` repository secret.
Create the `npm-private-release` environment with reviewers before enabling releases.
GitHub's `GITHUB_TOKEN` cannot publish to npm. No package was published during extraction.

## Develop

Use Node 22 and pnpm 9.15 (`corepack enable`). Run `pnpm install`, `pnpm build`,
`pnpm test`, and `pnpm typecheck`. `pnpm playground` starts the independent Vite
playground; it uses the local workspace package, so edit source for instant updates.
Run `pnpm --filter @revido-kit/playground build` to verify the playground.
`pnpm smoke` packs the package, checks exports and types, then installs it outside
this workspace into fresh npm/Vite and pnpm/Next applications and tests both in a
browser. `pnpm smoke --no-browser` runs the same installation/build checks without
the browser stage. Smoke `file:` dependencies are disposable artifact tests, not
production consumer pins.

## Release

1. Add a changeset with `pnpm changeset`; breaking changes before 1.0 are minor.
2. Merge features into `staging`. Run the Kit release workflow with publish off to
   open the version PR, or run `pnpm version:kit` locally.
3. Review the version, changelog, generated contracts, and CI. Merge the version PR.
4. Run Kit release on staging with publish on. It validates and publishes the
   immutable package to npm with restricted access and the `next` tag.
5. After consumer validation, promote the same artifact with
   `npm dist-tag add @revido-llc/kit@<version> latest --registry=https://registry.npmjs.org`.
   Never rebuild or republish an existing version. Creating a public package or
   making the repository public requires the owner's separate approval.

## Consumers

Use an exact published version in every application:

```sh
npm install --save-exact @revido-llc/kit@<version>
pnpm add -E @revido-llc/kit@<version>
yarn add --exact @revido-llc/kit@<version>
bun add --exact @revido-llc/kit@<version>
```

Authenticate to npm for private package access. Existing GitHub Packages consumers
must remove `@revido-llc:registry=https://npm.pkg.github.com` when switching this scope
to npm and configure npm credentials in local development, CI and deployment builds.
The ERP and MCP API currently remain pinned to the existing published GitHub version
0.2.1 until a private npm release is available. Do not point them to an unpublished
version or a local workspace. After publication, deliberately upgrade both pins and
lockfile, regenerate the MCP Kit snapshot, and run each consumer's checks.

The first extracted source version is 0.3.1. A source version does not imply an npm
release exists. Verify it with `npm view @revido-llc/kit@<version> version` before
changing consumer pins. Package runtime imports and CSS subpaths are standard ESM
and work independently of which package manager installs them. The Next adapter
and editor peers are optional; plain React consumers do not need Next or TipTap.

## History

The package directory history is imported from revido-app's staging branch with
`git filter-repo --path packages/kit/ --path-rename packages/kit/:`. Original authors, dates and messages
remain reachable in Git; rewritten paths are rooted at this repository. Shared
release/evaluation tooling was copied alongside the package during migration.

Source snapshot: `Revido-LLC/revido-app` staging commit
`9d494d5be2243a067b54588fad61890fa3378e42` (31 October 2026). Existing release workflow behavior and
Changesets configuration were adapted from that repository; publish is now manual
and uses npm credentials instead of GitHub Packages credentials.

Imported package history: 172 commits. The final source tree was checked against
the source snapshot before adapting standalone configuration. The former private
repository placeholder is retained as a second parent of the extraction commit.

## Public release preparation

The repository is being prepared for public npm distribution. The current release workflow retains its restricted-publication guard and must be replaced and verified before any public publication. Existing GitHub Packages versions remain available for pinned consumers. Do not publish a version until the package contents, public source history, package namespace, and release workflow have been reviewed.
