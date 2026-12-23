// Copies the live site's hashed scripts and styles into the new export, so tabs opened before a release keep working.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
import { get, siteUrl } from './live.mjs';

const ASSET = /\/?(?:_next\/)?(static\/[A-Za-z0-9_\-./~%[\]()]+\.(?:js|css|woff2))/g;

/** Hashed asset paths mentioned in a page, script or stylesheet. */
export function assetPaths(text) {
  return [...new Set([...text.matchAll(ASSET)].map(([, path]) => `/_next/${decodeURIComponent(path)}`))].filter((path) => !path.includes('..'));
}

export async function keepLiveChunks(out, fetchText) {
  const sitemap = await fetchText('/sitemap.xml');
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  const queue = [...new Set(['/', ...pages])], seen = new Set(queue);
  let kept = 0;
  const worker = async () => {
    for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
      const asset = path.startsWith('/_next/');
      const target = join(out, normalize(path));
      const body = await fetchText(path, asset);
      if (body === null) continue;
      if (asset && !existsSync(target)) {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, body);
        kept++;
      }
      if (path.endsWith('.woff2')) continue;
      for (const next of assetPaths(body.toString())) if (!seen.has(next)) { seen.add(next); queue.push(next); }
    }
  };
  // Workers that find the queue briefly empty would stop early, so run rounds until nothing is left.
  while (queue.length) await Promise.all(Array.from({ length: 12 }, worker));
  return kept;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = process.argv[2];
  if (!out || !existsSync(out)) throw new Error('Usage: keep-live-chunks.mjs <site/out>');
  const kept = await keepLiveChunks(out, async (path, asset) => {
    const response = await get(siteUrl(path));
    if (!response?.ok) {
      if (path === '/sitemap.xml') throw new Error('The live sitemap is unavailable, so older tabs would break.');
      return null;
    }
    return asset ? Buffer.from(await response.arrayBuffer()) : response.text();
  });
  console.log(`Kept ${kept} files from the live release.`);
}
