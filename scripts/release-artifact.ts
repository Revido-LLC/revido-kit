import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';

/** Every file the package may contain. `smoke.ts` checks it on pull requests, so a new file is caught before a release. */
export const allowedArtifactPath = /^package\/(?:package\.json|README\.md|CHANGELOG\.md|CHAT\.md|LOCALIZATION\.md|LICENSE|THIRD_PARTY_NOTICES\.md|skills\/revido-kit\/SKILL\.md|skills\/revido-kit\/references\/(?:agent-actions|components|compose|email|pdf|theming)\.md|dist\/.+\.(?:js|d\.ts|css|json|md|txt)|eslint\/(?:index|restrictions|restyle|class-strings|no-kit-restyle|no-margin|no-own-part|no-cut-off-button|no-misuse|usage|jsx|remedy|kit-import)\.(?:js|d\.ts)|fonts\/(?:InterVariable(?:-Italic)?\.woff2|LICENSE\.txt))$/;
const text = (b: Buffer) => b.toString('utf8').replace(/\0.*$/s, '');

/** Verify an immutable tarball without extracting archive-controlled paths. */
export async function verifyReleaseArtifact(input: {tarball: string; expectedSha256: string; expectedVersion: string}): Promise<{name: '@revido/kit'; version: string; sha256: string}> {
  if (!/^[a-f0-9]{64}$/.test(input.expectedSha256)) throw new Error('Invalid digest');
  const compressed = await readFile(input.tarball);
  const sha256 = createHash('sha256').update(compressed).digest('hex');
  if (sha256 !== input.expectedSha256) throw new Error('Artifact digest mismatch');
  const archive = gunzipSync(compressed, {maxOutputLength: 64 * 1024 * 1024});
  const files = new Map<string, Buffer>();
  let offset = 0, ended = false;
  while (offset + 512 <= archive.length) {
    const header = archive.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) { ended = true; break; }
    const stored = parseInt(text(header.subarray(148,156)).trim(), 8);
    let checksum = 0; for (let i = 0; i < 512; i++) checksum += i >= 148 && i < 156 ? 32 : header[i]!;
    if (!Number.isFinite(stored) || stored !== checksum) throw new Error('Invalid tar checksum');
    const name = text(header.subarray(0,100)), prefix = text(header.subarray(345,500));
    const path = prefix ? `${prefix}/${name}` : name;
    if (!allowedArtifactPath.test(path) || path.split('/').some(part => part === '..' || part === '.' || part === '')) throw new Error(`Unexpected artifact path: ${JSON.stringify(path)}`);
    const type = header[156];
    if (type !== 0 && type !== 48) throw new Error('Unsupported archive entry type');
    if (files.has(path)) throw new Error('Duplicate artifact path');
    const sizeText = text(header.subarray(124,136)).trim();
    if (!/^[0-7]+$/.test(sizeText)) throw new Error('Invalid tar size');
    const size = parseInt(sizeText,8), start = offset+512, end = start+size;
    if (!Number.isSafeInteger(size) || end > archive.length) throw new Error('Truncated artifact');
    files.set(path,archive.subarray(start,end)); offset = start + Math.ceil(size/512)*512;
  }
  if (!ended) throw new Error('Missing archive terminator');
  for (const path of ['package/LICENSE','package/THIRD_PARTY_NOTICES.md','package/fonts/LICENSE.txt']) if (!files.has(path)) throw new Error(`Missing notice: ${path}`);
  const manifest = files.get('package/package.json'); if (!manifest) throw new Error('Missing package manifest');
  const pkg = JSON.parse(manifest.toString('utf8'));
  if (pkg.name !== '@revido/kit') throw new Error('Unexpected package name');
  if (pkg.version !== input.expectedVersion) throw new Error('Artifact version mismatch');
  if (pkg.license !== 'MIT' || pkg.publishConfig?.access !== 'public') throw new Error('Expected MIT and public package');
  return {name:'@revido/kit',version:pkg.version,sha256};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [tarball,expectedSha256,expectedVersion] = process.argv.slice(2);
  if (!tarball || !expectedSha256 || !expectedVersion) throw new Error('Usage: release-artifact.ts <tarball> <sha256> <version>');
  console.log(JSON.stringify(await verifyReleaseArtifact({tarball,expectedSha256,expectedVersion})));
}
