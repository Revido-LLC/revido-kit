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

## Shipping kit.revido.co

The site (`site/`, Worker `revido-kit-site-production`) and the private builder
(`Revido-LLC/revido-kit-builder`, Worker `revido-kit-builder-production`) must run
the **same Kit version**. The site follows this repository's version through
`workspace:*`; the builder pins `@revido-llc/kit` exactly and exposes it as
`kitVersion` in `/api/studio-manifest`. In production the site accepts the Studio
only when the two are equal (`parseStudioManifest`, strict outside `next dev`), so a
mismatch shows "The builder could not connect" in the composer while the static
pages keep working.

1. Release the Kit and merge it to `staging` (above), and publish it to npm.
2. Builder: bump the pin, run `scripts/update-catalog-hash.ts` and
   `scripts/build-export-runtime.ts`, merge to its `staging`, then run its staging
   release and production release workflows with the reviewed commit SHA.
3. Site: from `site/`, run `pnpm build`, then `pnpm exec wrangler deploy --config
   wrangler.production.jsonc`. Do steps 2 and 3 back to back; either order leaves
   the composer unavailable until both are live.
4. Verify: `curl https://kit.revido.co/api/studio-manifest` reports the new
   `kitVersion`, `/docs` shows the install line for that version, and the security
   headers from `site/public/_headers` are present on `/`.

Roll back by redeploying the previous commit of each Worker. Shared links live for
seven days and are bound to the Kit version that created them, so links made before
an upgrade stop opening after it.

`npm install @revido-llc/kit` resolves the `latest` dist-tag. Releases publish with
the `next` tag, so promote `latest` only after acceptance (see step 5 above);
until then the docs pin the exact version.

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
