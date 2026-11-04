# Releases and consumer upgrades

Revido Kit is being prepared for public distribution under the MIT license. The
first public npm version is not yet published. Existing GitHub Packages versions
remain available to consumers pinned to that registry; an npm release does not
change ERP or MCP pins automatically.

## Development

Use Node 22 and pnpm 9.15. Run `pnpm install --frozen-lockfile`, `pnpm build`,
`pnpm typecheck`, and `pnpm test`. `pnpm playground` runs the independent Vite
playground. `pnpm smoke` packs the Kit and builds fresh Next and Vite consumers;
`pnpm smoke --no-browser` skips only the browser stage.

## Preparing a release

1. Add a changeset with `pnpm changeset`, then merge feature work to `staging`.
2. Run `pnpm version:kit` on a release branch, review the version, changelog and
   generated contracts, and merge the release branch to `staging`. Ensure the
   modular examples intended for the initial release are included before packing.
3. Configure npm trusted publishing for `Revido-LLC/revido-kit`, workflow
   `release.yml`, and protected GitHub environment `npm-public-release`. The npm
   organization must authorize the package name. OIDC requires a supported
   GitHub-hosted runner; the validated build and tests run on Boat.
4. Dispatch the release workflow from `staging` with the exact version and
   `publish` false. Verify all checks and the uploaded artifact digest. With
   `publish` true, the hosted publisher verifies the exact artifact and publishes
   it with public access and the `next` tag. A pre-existing version or registry
   error stops the workflow; it never rebuilds an artifact or overwrites a release.
5. Verify the registry artifact integrity and clean, unauthenticated consumer
   installs. Promote `latest` only after acceptance; manage dist-tags through an
   authorized npm account or trusted publisher with dist-tag permission. Recover
   by restoring a previous tag or publishing a new version, never replacing bytes.

Before making the repository public, review all reachable history, source, bundled
assets and licenses. Record redacted evidence and resolve findings. The release
workflow does not itself authorize a visibility change or supply npm scope access.
If npm requires an initial token-based bootstrap before configuring trusted
publishing, use a narrowly scoped, temporary credential and revoke it afterward.

## Consumers

After public publication, install the verified exact version without credentials:

```sh
npm install --save-exact @revido-llc/kit@<version>
pnpm add -E @revido-llc/kit@<version>
```

Existing consumers using GitHub Packages should keep their current pins until a
separate reviewed upgrade. Switching to npm requires updating their scope mapping,
lockfile and relevant CI/build credentials. Verify the chosen version with
`npm view @revido-llc/kit@<version> version` first; a source version alone does not
establish that the version has been published. The Next adapter and editor peers
remain optional.

## History

The package directory history was imported from the revido-app staging branch,
rooted at this repository. Public visibility must follow a complete review of the
actual reachable refs and any imported client or internal material.
