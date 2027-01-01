import { createHash } from 'node:crypto';
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { allowedArtifactPath, verifyReleaseArtifact } from './release-artifact';

function fixture(entries: Record<string, string>) {
  const blocks: Buffer[] = [];
  for (const [name, content] of Object.entries(entries)) {
    const data = Buffer.from(content), header = Buffer.alloc(512);
    header.write(name, 0, 100); header.write('0000644\0', 100); header.write('0000000\0',108); header.write('0000000\0',116);
    header.write(data.length.toString(8).padStart(11,'0')+'\0',124); header.write('00000000000\0',136);
    header.fill(32,148,156); header.write('0',156); header.write('ustar\0',257); header.write('00',263);
    const sum = header.reduce((a,b)=>a+b,0); header.write(sum.toString(8).padStart(6,'0')+'\0 ',148);
    blocks.push(header,data,Buffer.alloc((512-data.length%512)%512));
  }
  const archive = gzipSync(Buffer.concat([...blocks,Buffer.alloc(1024)]));
  const file = join(mkdtempSync(join(tmpdir(),'kit-release-test-')),'kit.tgz'); writeFileSync(file,archive);
  return {tarball:file,expectedSha256:createHash('sha256').update(archive).digest('hex'),expectedVersion:'0.4.0'};
}
const entries = { 'package/package.json':JSON.stringify({name:'@revido/kit',version:'0.4.0',license:'MIT',publishConfig:{access:'public'}}), 'package/LICENSE':'license', 'package/THIRD_PARTY_NOTICES.md':'notice', 'package/fonts/LICENSE.txt':'font license', 'package/dist/index.js':'export {}' };
describe('verifyReleaseArtifact', () => {
  it('accepts matching public package and returns its digest', async () => {
    const input=fixture(entries); await expect(verifyReleaseArtifact(input)).resolves.toEqual({name:'@revido/kit',version:'0.4.0',sha256:input.expectedSha256});
  });
  it('accepts the restyle lint files and shipped AI skill', async () => {
    const input=fixture({...entries,'package/eslint/restyle.js':'x','package/eslint/restyle.d.ts':'x','package/eslint/no-kit-restyle.js':'x','package/eslint/no-kit-restyle.d.ts':'x','package/skills/revido-kit/SKILL.md':'# Revido Kit','package/skills/revido-kit/references/agent-actions.md':'# Agent','package/skills/revido-kit/references/compose.md':'# Compose','package/skills/revido-kit/references/email.md':'# Email','package/skills/revido-kit/references/pdf.md':'# PDF','package/skills/revido-kit/references/theming.md':'# Theming'}); await expect(verifyReleaseArtifact(input)).resolves.toMatchObject({name:'@revido/kit'});
  });
  it('accepts every lint file in this repository', () => {
    const files = readdirSync(fileURLToPath(new URL('../eslint/', import.meta.url))).map(name => `package/eslint/${name}`);
    expect(files).toContain('package/eslint/no-margin.js');
    expect(files).toContain('package/eslint/no-cut-off-button.js');
    expect(files).toContain('package/eslint/no-own-part.js');
    expect(files).toContain('package/eslint/no-misuse.js');
    expect(files).toContain('package/eslint/kit-import.js');
    expect(files.filter(path => !allowedArtifactPath.test(path))).toEqual([]);
  });
  it('accepts every file of the skill in this repository', () => {
    const skill = fileURLToPath(new URL('../skills/', import.meta.url));
    const files = readdirSync(skill, {recursive:true, withFileTypes:true}).filter(entry => entry.isFile()).map(entry => `package/skills/${relative(skill, join(entry.parentPath, entry.name))}`);
    expect(files.length).toBeGreaterThan(1);
    expect(files.filter(path => !allowedArtifactPath.test(path))).toEqual([]);
  });
  it('rejects wrong digest, version, restricted access, missing notice and traversal', async () => {
    const input=fixture(entries); await expect(verifyReleaseArtifact({...input,expectedSha256:'0'.repeat(64)})).rejects.toThrow(/digest/i);
    await expect(verifyReleaseArtifact({...input,expectedVersion:'0.4.1'})).rejects.toThrow(/version/i);
    await expect(verifyReleaseArtifact(fixture({...entries,'package/package.json':JSON.stringify({name:'wrong',version:'0.4.0',license:'MIT',publishConfig:{access:'public'}})}))).rejects.toThrow(/name/i);
    await expect(verifyReleaseArtifact(fixture({...entries,'package/package.json':JSON.stringify({name:'@revido/kit',version:'0.4.0',license:'MIT',publishConfig:{access:'restricted'}})}))).rejects.toThrow(/public/i);
    const missing={...entries}; delete (missing as Record<string,string>)['package/THIRD_PARTY_NOTICES.md']; await expect(verifyReleaseArtifact(fixture(missing))).rejects.toThrow(/notice/i);
    await expect(verifyReleaseArtifact(fixture({...entries,'package/../secret':'x'}))).rejects.toThrow('Unexpected artifact path: "package/../secret"');
  });
});
