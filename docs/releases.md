# Releases and consumer upgrades

[`@revido/kit`](https://www.npmjs.com/package/@revido/kit) is public on npm
under the MIT license. Published versions of `@revido-llc/kit` remain available
for existing installs. GitHub Packages consumers upgrade separately through
their normal release process.

[Automation](automation.md) prepares, tests and stages releases and ships the site once an owner turns it on. The
steps below are the same process by hand, and explain what the automation checks.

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
   `publish` true, the hosted publisher verifies that artifact and publishes it
   as `latest`, without a step by hand. This needs **Allow npm publish** (and
   **Allow npm dist-tag**, so `next` follows) on the trusted publisher. With
   `staged` true, or when a workflow started the run, it is only staged with the `next` tag, and an npm maintainer
   approves it. A pre-existing version, a version that is not newer than
   `latest`, or a registry error stops the workflow.
5. Verify the published artifact.

After a change to the trusted publisher on npm, test it without a release. The run adds and
removes a tag named `access-check`, which proves the tag permission, and shows how the
registry answers a second publish of `latest`. Only a real release fully proves the first:

```sh
gh workflow run release.yml --ref staging -f version=none -f check_access=true
```

### First release under the new scope

Run step 4 with `publish` false and download the reviewed artifact and
`SHA256SUMS`. Verify the digest from the download directory. An npm maintainer
with write access to `@revido` then stages those exact bytes:

```sh
npm stage publish ./revido-kit-0.15.1.tgz --ignore-scripts --access public --tag latest
```

Use the staged package review to approve the first release with 2FA. Verify
the public tarball and a fresh unpinned install. Configure the GitHub
trusted publisher in the new package's npm settings for subsequent releases.

## Verifying and promoting a published version

Use a clean npm configuration with the public registry and no registry
credentials for the verification steps. Inspect the tags and published versions
before choosing a candidate.

```sh
npm view @revido/kit dist-tags versions --json
npm view @revido/kit@<version> dist.integrity
npm pack @revido/kit@<version>
pnpm smoke --tarball /absolute/path/to/revido-kit-<version>.tgz
```

Confirm the tarball matches the registry integrity. Run the full smoke suite
with Chromium installed to verify the production builds, themes, and
interactions in both consumers.

Record the current `latest` target immediately before promotion. A package
maintainer with npm write access can move `latest` to the verified artifact
after signing in and completing any npm two-factor prompt. That is only needed
after a staged release or to roll back: `release.yml` moves `latest` itself.

```sh
npm dist-tag ls @revido/kit
npm dist-tag add @revido/kit@<verified-version> latest
npm dist-tag ls @revido/kit
```

In a fresh directory with no lockfile or registry credentials, run
`npm init -y`, `npm install @revido/kit`, and
`npm ls @revido/kit --depth=0`. Confirm the install resolved to the promoted
version. Roll back with `npm dist-tag add @revido/kit@<previous-latest> latest`
and repeat the tag and fresh-install checks.

The legacy scope was promoted from `0.6.1` to `0.13.1` on 2026-11-22 and
to `0.14.0` on 2026-11-24. The legacy rollback command is
`npm dist-tag add @revido-llc/kit@0.13.1 latest`.

Before making the repository public, review all reachable history, source, bundled
assets and licenses. Record redacted evidence and resolve findings. The release
workflow does not itself authorize a visibility change or supply npm scope access.

## Shipping kit.revido.co

The site (`site/`, Worker `revido-kit-site-production`) and the private builder
(`Revido-LLC/revido-kit-builder`, Worker `revido-kit-builder-production`) must run
the **same Kit version**. The site follows this repository's version through
`workspace:*`; the builder pins `@revido/kit` exactly and exposes it as
`kitVersion` in `/api/studio-manifest`. In production the site accepts the Studio
only when the two are equal (`parseStudioManifest`, strict outside `next dev`), so a
mismatch shows "The builder could not connect" in the composer while the static
pages keep working. Verified public site builds also check the builder's Kit
docs hash to catch different artifacts that claim the same version.

1. Verify the published npm release. In the builder, bump the exact pin, run
   `scripts/update-catalog-hash.ts` and `scripts/build-export-runtime.ts`, and
   merge the checked change to `staging`. From the reviewed Kit revision, run
   `pnpm --filter @revido-kit/site build:public`. This verifies the public
   npm tarball integrity and matches the manifest, registry, and docs against
   the checkout. The docs bind to the Kit source used in the demos. The build
   stops if they differ. Use this export for production. A normal build is a
   preview and its AI prompts identify it as such. Build from a full clone: the
   sitemap dates each page from git history, and a shallow clone omits those
   dates rather than publish wrong ones.
2. Record both active Cloudflare deployments and Worker version IDs. Upload the
   reviewed builder candidate and its immutable Studio asset. Preserve the active
   production bindings and generation controls. The builder's current production
   workflow prepares a generation-disabled deployment. A release operator must
   verify candidate readiness before assigning it production traffic.
3. Keep the existing builder at 100% and attach the candidate at 0% using
   [Cloudflare version overrides](https://developers.cloudflare.com/workers/versions-and-deployments/version-overrides/).
   Deploy the site router against the existing static export first. Set
   `STUDIO_ROUTE_VERSIONS` to a JSON string with `defaultKit`, `legacyKit`, and
   `versions` (a map from the two Kit versions to their builder Worker version
   IDs). Start with the existing Kit as the default. Use the current legacy
   client mapping for browsers that predate the version header.
4. Send `X-Revido-Studio-Kit: <candidate>` to `/api/studio-manifest` and
   `/api/health`. Verify the version, Studio module integrity, and
   `generationEnabled: true`. Compare the manifest's `kitDocsHash` to
   `docsHash` in the candidate site's `out/kit-release.json`. Complete a real generation through the candidate
   before switching the site. Keep the older static chunks available to tabs
   that already loaded the previous site.
5. Deploy the new site export with the new `defaultKit`, keeping the routing map.
   Move the matched builder to 100% with the previous version at 0% while it
   serves older tabs. Verify the public manifest and health, the pinned install
   line in `/docs`, and a create-and-edit session in the public builder.

To roll back this cutover, return the site to the bridge version first. Restore
the previous default builder while keeping both versions addressable. Confirm
generation through the restored site before removing either version. Shared
links live for seven days and are bound to the Kit version that created them.

Keep browser demo and generated project installs pinned to the Kit version
they use. Moving npm's `latest` tag requires no site or builder deploy.

## Consumers

Install the verified public version without credentials:

```sh
npm install --save-exact @revido/kit
pnpm add -E @revido/kit
```

The [public Next.js starter](https://github.com/Revido-LLC/revido-kit-starter-public)
has its own exact Kit pin and runs `pnpm check` in CI. Move the pin after every release: the site
monitor opens an issue while it is behind npm's `latest`. With the starter in `KIT_CONSUMER_REPOS` the weekly
upgrade workflow opens that pull request. It is a reviewed source snapshot
of the private starter, with its own Git history.

Existing consumers using GitHub Packages should keep their current pins until a
separate reviewed upgrade. Switching to npm requires updating their scope mapping,
lockfile and relevant CI/build credentials. Verify the chosen version with
`npm view @revido/kit@<version> version` first; a source version alone does not
establish that the version has been published. The Next adapter and editor peers
remain optional.

## History

The package directory history was imported from the revido-app staging branch,
rooted at this repository. Public visibility must follow a complete review of the
actual reachable refs and any imported client or internal material.
