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
