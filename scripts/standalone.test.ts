import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import pkg from '../package.json';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
describe('standalone distribution', () => {
  it('exposes the publishable root package to Changesets workspace discovery', async () => {
    const require = createRequire(import.meta.url);
    const fromChangesets = createRequire(require.resolve('@changesets/cli'));
    const { getPackages } = fromChangesets('@manypkg/get-packages') as {
      getPackages: (root: string) => Promise<{ packages: { packageJson: { name: string } }[] }>;
    };
    const workspace = await getPackages(new URL('..', import.meta.url).pathname);
    expect(workspace.packages.map((entry) => entry.packageJson.name)).toContain(pkg.name);
  });
  it('prepares public npm publishing and has no monorepo dependency', () => {
    expect(pkg.publishConfig.registry).toBe('https://registry.npmjs.org');
    expect(pkg.publishConfig.access).toBe('public');
    expect(pkg.repository.url).toBe('https://github.com/Revido-LLC/revido-kit.git');
    expect(JSON.stringify(pkg.devDependencies)).not.toContain('workspace:');
    expect(read('tsconfig.json')).not.toContain('@revido/tsconfig');
  });
  it('requires deliberate protected public release dispatch after validation', () => {
    const workflow = read('.github/workflows/release.yml');
    expect(workflow).toContain('workflow_dispatch:');
    expect(workflow).not.toContain('push:');
    expect(workflow).toContain('environment: npm-public-release');
    expect(workflow).toContain('pnpm smoke --no-browser');
    expect(workflow).toContain('actions/download-artifact@v4');
    expect(workflow).toContain('--access public');
  });
});
