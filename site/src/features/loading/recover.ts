const KEY = 'revido-kit-reloaded';
/** Long enough that a page which still misses its code after a reload says so instead of starting again and again. */
const ONCE_IN = 10 * 60_000;

/** The file a failed import names, when it is one of the site's own. */
const fileOf = (error: unknown) => error instanceof Error ? /\/_next\/static\/[^\s?'")]+\.(?:js|css)/.exec(error.message)?.[0] : undefined;

function isFirstReload(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY)) < ONCE_IN) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
    return true;
  } catch {
    // Without storage nothing would stop a second reload.
    return false;
  }
}

/**
 * A tab that stays open across a release asks for code that is gone. The page of today knows the new names, so it loads
 * again, once. Without a connection, or when the file is there after all, a reload would only lose the page: then this
 * answers false and the caller says that it did not work.
 */
export async function reloadIfOutdated(error: unknown): Promise<boolean> {
  const file = fileOf(error);
  if (!file) return false;
  const isGone = await fetch(file, {method: 'HEAD', cache: 'no-store'}).then(({status}) => status === 404 || status === 410, () => false);
  if (!isGone || !isFirstReload()) return false;
  location.reload();
  return true;
}
