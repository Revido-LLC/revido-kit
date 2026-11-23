import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const files = ['manifest.json', 'registry.json', 'docs/index.json'] as const;

/** Match the catalog built from the checkout to the exact published npm artifact. */
export function verifyPublicKit(version: string, readLocal: (file: typeof files[number]) => Buffer) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Expected an exact Kit release version');
  const dir = mkdtempSync(join(tmpdir(), 'kit-site-release-'));
  try {
    const registry = 'https://registry.npmjs.org';
    const spec = `@revido-llc/kit@${version}`;
    const npm = (args: string[]) => execFileSync('npm', args, {cwd: dir, encoding: 'utf8'});
    const integrity: unknown = JSON.parse(npm(['view', spec, 'dist.integrity', '--json', '--registry', registry]));
    if (typeof integrity !== 'string' || !/^sha512-[A-Za-z0-9+/]+={0,2}$/.test(integrity)) {
      throw new Error(`Missing npm artifact integrity for ${spec}`);
    }
    const [pack] = JSON.parse(npm(['pack', spec, '--json', '--ignore-scripts', '--registry', registry])) as {filename: string; integrity: string}[];
    if (!pack || pack.integrity !== integrity || pack.filename !== `revido-llc-kit-${version}.tgz`) {
      throw new Error(`Unexpected npm artifact for ${spec}`);
    }
    const tarball = join(dir, pack.filename);
    if (`sha512-${createHash('sha512').update(readFileSync(tarball)).digest('base64')}` !== integrity) {
      throw new Error(`npm artifact integrity mismatch for ${spec}`);
    }
    const hash = createHash('sha256');
    for (const file of files) {
      const published = execFileSync('tar', ['-xOf', tarball, `package/dist/generated/${file}`], {maxBuffer: 8 * 1024 * 1024});
      if (!published.equals(readLocal(file))) throw new Error(`Workspace Kit ${file} differs from published ${spec}. Prepare and publish the matching release before deploying.`);
      hash.update(published).update('\0');
    }
    return {version, integrity, docsHash: hash.digest('hex')};
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
}
