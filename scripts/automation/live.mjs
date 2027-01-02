// Reads the public state of the Kit: npm, the live site and its builder.
const SITE = process.env.KIT_SITE_URL ?? 'https://kit.revido.co';

/** Three tries, because one dropped connection must not raise an alarm or stop a release. */
export async function get(url, init = {}) {
  let last;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((done) => setTimeout(done, 1000 * attempt));
    try {
      last = await fetch(url, { ...init, signal: AbortSignal.timeout(15_000) });
      if (last.status < 500) return last;
    } catch { /* retried */ }
  }
  return last;
}

export const json = async (url, init) => {
  const response = await get(url, init);
  if (!response?.ok) return null;
  return response.json().catch(() => null);
};

export const siteUrl = (path) => new URL(path, SITE).href;
export const liveRelease = () => json(siteUrl('/kit-release.json'), { cache: 'no-store' });
export const npmInfo = () => json('https://registry.npmjs.org/@revido%2fkit', { headers: { accept: 'application/vnd.npm.install-v1+json' } });

/** The package.json of the public starter that the docs link to. */
export const starterPackage = () => json('https://raw.githubusercontent.com/Revido-LLC/revido-kit-starter-public/HEAD/package.json', { cache: 'no-store' });

/** What the builder answers to a browser running this Kit version. */
export async function builderFor(version) {
  const init = { headers: { 'X-Revido-Studio-Kit': version }, cache: 'no-store' };
  const [manifest, health] = await Promise.all([json(siteUrl('/api/studio-manifest'), init), json(siteUrl('/api/health'), init)]);
  return manifest && { kitVersion: manifest.kitVersion, kitDocsHash: manifest.kitDocsHash, generationEnabled: health?.generationEnabled };
}
