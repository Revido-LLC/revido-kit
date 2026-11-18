/** Classify CI events; runner selection is independently enforced in workflow conditions. */
export function classifyEvent({ eventName, repository, headRepository, ref }) {
  if (repository !== 'Revido-LLC/revido-kit') return 'blocked';
  if (eventName === 'pull_request') {
    if (!headRepository) return 'blocked';
    return headRepository === repository ? 'trusted' : 'fork';
  }
  if (eventName === 'push' && ['refs/heads/main', 'refs/heads/staging'].includes(ref)) return 'trusted';
  return 'blocked';
}

/**
 * Decide which pull-request checks a change needs, from its changed paths.
 * - `docs/` is read by nothing in the Kit or the site, so it needs no checks.
 * - `site/` changes need the site checks only: the Kit's tests and typecheck never include it.
 * - Anything else (src/, scripts/, package.json, the lockfile, workflows, root Markdown that
 *   feeds the generated docs...) can change the package, and the site consumes the package
 *   from this workspace, so it needs both.
 * An empty or unknown change runs everything: a gate must fail open to more checks, never fewer.
 */
export function classifyChanges(files) {
  const paths = files.filter(Boolean);
  if (paths.length === 0) return { kit: true, site: true };
  let kit = false;
  let site = false;
  for (const path of paths) {
    if (path.startsWith('docs/')) continue;
    site = true;
    if (!path.startsWith('site/')) kit = true;
  }
  return { kit, site };
}
