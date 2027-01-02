// What automation may change and when it may act. Pure functions; the workflows only gather facts and obey the answer.

/** Files `pnpm build` writes and the repository commits. */
export const GENERATED_PATHS = ['src/generated/', 'site/src/generated/', 'skills/revido-kit/SKILL.md', 'skills/revido-kit/references/components.md', 'skills/revido-kit/references/compose.md', 'LOCALIZATION.md'];
/** Files `pnpm version:kit` changes on top of those. */
const RELEASE_PATHS = ['package.json', 'CHANGELOG.md'];
/** Used changesets; `.changeset/config.json` decides how versions are made, so it needs a person. */
const CHANGESET = /^\.changeset\/[^/]+\.md$/;

export const BRANCHES = { generated: 'automation/generated', release: 'automation/release' };

const inside = (path, allowed) => allowed.some((entry) => (entry.endsWith('/') ? path.startsWith(entry) : path === entry));

/** Paths an automation change of this kind must not contain. Anything returned here stops an automatic merge. */
export function forbiddenPaths(kind, paths) {
  if (!Object.hasOwn(BRANCHES, kind)) throw new Error(`Unknown automation kind "${kind}"`);
  const allowed = kind === 'release' ? [...GENERATED_PATHS, ...RELEASE_PATHS] : GENERATED_PATHS;
  return paths.filter((path) => path && !inside(path, allowed) && !(kind === 'release' && CHANGESET.test(path)));
}

/** A release may change only the version in package.json: a dependency or script change needs a person. */
export function onlyVersionChanged(before, after) {
  const { version: from, ...rest } = JSON.parse(before);
  const { version: to, ...next } = JSON.parse(after);
  return from !== to && JSON.stringify(rest) === JSON.stringify(next);
}

/**
 * Whether to ship kit.revido.co now. The site and the builder must run the same Kit, so a new version waits until
 * the builder already answers for it with generation on. Nothing is touched while the answer is "wait".
 */
export function planSiteRelease({ version, commit, published, latest, supported, paused, live, builder }) {
  if (!supported) return { action: 'wait', reason: `Kit ${version} was released before site releases existed. They start with the next Kit release.` };
  if (!published) return { action: 'wait', reason: `@revido/kit@${version} is not on npm yet.` };
  if (live?.version === version && live.commit === commit) return { action: 'none', reason: `kit.revido.co already serves ${version} from ${commit.slice(0, 8)}.` };
  if (latest !== version) return { action: 'wait', reason: `npm still installs ${latest} by default. Move the latest tag to ${version} first; see docs/releases.md.` };
  if (paused) return { action: 'wait', reason: `The last deploy of ${commit.slice(0, 8)} failed. Close its issue to try again.` };
  if (builder?.kitVersion !== version) return { action: 'wait', reason: `The builder serves Kit ${builder?.kitVersion ?? 'nothing'} for a ${version} client. Release the builder first.` };
  if (live?.version !== version && builder.generationEnabled !== true) return { action: 'wait', reason: `The builder has ${version} but page generation is off. Turn it on, or the new site ships with a dead composer.` };
  return { action: 'deploy', reason: live?.version === version ? `Site changes for ${version}.` : `Kit ${live?.version ?? 'unknown'} → ${version}.` };
}

/**
 * Problems a visitor would notice, in plain words. An empty list means healthy. `starter` is the package.json of the
 * public starter, null when it cannot be read; leave it out where only the site counts, as in a release.
 */
export function siteProblems({ pages, release, latest, manifest, health, starter }) {
  const problems = pages.filter(({ status }) => status !== 200).map(({ path, status }) => `${path} answers ${status || 'nothing'}.`);
  if (!release?.version) problems.push('kit-release.json is missing, so the live version is unknown.');
  else {
    if (latest && release.version !== latest) problems.push(`The site documents ${release.version}, but npm installs ${latest}.`);
    if (manifest?.kitVersion !== release.version) problems.push(`The builder runs Kit ${manifest?.kitVersion ?? 'unknown'}, the site ${release.version}: the composer cannot connect.`);
    else if (manifest.kitDocsHash !== release.docsHash) problems.push('The builder and the site were built from different Kit files with the same version.');
  }
  if (health?.generationEnabled !== true) problems.push(`Page generation is off (health: ${health?.status ?? 'no answer'}).`);
  if (starter !== undefined && latest) {
    const pin = starter?.dependencies?.['@revido/kit'];
    if (pin !== latest) problems.push(`The public starter installs Kit ${pin ?? 'unknown'}, but npm installs ${latest}.`);
  }
  return problems;
}
