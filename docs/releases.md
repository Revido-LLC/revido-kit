# Releases and consumer upgrades

[`@revido-llc/kit`](https://www.npmjs.com/package/@revido-llc/kit) is public on npm
under the MIT license. Existing GitHub Packages consumers upgrade separately
through their normal release process.

## Development

Use Node 22 and pnpm 9.15. Run `pnpm install --frozen-lockfile`, `pnpm build`,
`pnpm typecheck`, and `pnpm test`. `pnpm playground` runs the independent Vite
playground. `pnpm smoke` packs the Kit and builds fresh Next and Vite consumers;
`pnpm smoke --no-browser` skips only the browser stage.

## Preparing a release

1. Add a changeset with `pnpm changeset`, then merge feature work to `staging`.
2. Run `pnpm version:kit` on a release branch, review the version, changelog and
   generated contracts, and merge the release branch to `staging`.
3. Configure npm trusted publishing for `Revido-LLC/revido-kit`, workflow
   `release.yml`, and protected GitHub environment `npm-public-release`. The npm
   organization must authorize the package name. OIDC requires a supported
   GitHub-hosted runner; the validated build and tests run on Boat.
4. Dispatch the release workflow from `staging` with the exact version and
   `publish` false. Verify all checks and the uploaded artifact digest. With
   `publish` true, the hosted publisher verifies and stages that artifact with
   public access and the `next` tag. An authorized npm maintainer approves the
   staged release. A pre-existing version or registry error stops the workflow.
5. Verify the published artifact and promote the tag after acceptance.

## Verifying and promoting a published version

Use a clean npm configuration with the public registry and no registry
credentials for the verification steps. Inspect the tags and published versions
before choosing a candidate.

```sh
npm view @revido-llc/kit dist-tags versions --json
npm view @revido-llc/kit@<version> dist.integrity
npm pack @revido-llc/kit@<version>
pnpm smoke --tarball /absolute/path/to/revido-llc-kit-<version>.tgz
```

Confirm the tarball matches the registry integrity. Run the full smoke suite
with Chromium installed to verify the production builds, themes, and
interactions in both consumers.

Record the current `latest` target immediately before promotion. A package
maintainer with npm write access can move `latest` to the verified artifact
after signing in and completing any npm two-factor prompt. The trusted
publisher in `release.yml` is configured for staging only. CI-based tag
changes would require the separate **Allow npm dist-tag** permission and a
reviewed tag operation in the protected release workflow.

```sh
npm dist-tag ls @revido-llc/kit
npm dist-tag add @revido-llc/kit@<verified-version> latest
npm dist-tag ls @revido-llc/kit
```

In a fresh directory with no lockfile or registry credentials, run
`npm init -y`, `npm install @revido-llc/kit`, and
`npm ls @revido-llc/kit --depth=0`. Confirm the install resolved to the promoted
version. Roll back with `npm dist-tag add @revido-llc/kit@<previous-latest> latest`
and repeat the tag and fresh-install checks.

The verified candidate on 2026-11-22 was 0.13.1. The previous `latest` was 0.6.1,
so the rollback command for this promotion is
`npm dist-tag add @revido-llc/kit@0.6.1 latest`.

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

Keep browser demo and generated project installs pinned to the Kit version
they use. Moving npm's `latest` tag requires no site or builder deploy.

## Consumers

Install the verified public version without credentials:

```sh
npm install --save-exact @revido-llc/kit@0.13.1
pnpm add -E @revido-llc/kit@0.13.1
```

The [public Next.js starter](https://github.com/Revido-LLC/revido-kit-starter-public)
pins this version and runs `pnpm check` in CI. It is a reviewed source snapshot
of the private starter, with its own Git history.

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
