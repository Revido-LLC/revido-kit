// Writes llms.txt, llms-full.txt, search-index.json and components/<slug>.md into public/ from the Markdown
// the Kit ships, so agents (and the "Use with AI" menu) can read every component page as plain Markdown.
// Generated, git-ignored; runs before build and dev.
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import registry from '@revido/kit/registry.json' with {type: 'json'};
import {verifyPublicKit} from './verify-public-kit';
import kitPackage from '@revido/kit/package.json' with {type: 'json'};
import {rewriteKitLinks} from '../src/features/catalog/agent-prompt';
import {renderAgentDocs} from '../src/features/catalog/agent-docs';

const require = createRequire(import.meta.url);
const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const readKit = (path: string) => readFileSync(require.resolve(`@revido/kit/${path}`), 'utf8');
const proofPath = join(publicDir, 'kit-release.json');
rmSync(proofPath, {force: true});
const proof = process.argv.includes('--public') ? verifyPublicKit(kitPackage.version, path => {
  return readFileSync(require.resolve(`@revido/kit/${path === 'docs/index.json' ? 'docs.json' : path}`));
}) : null;

const files = renderAgentDocs({
  slugs: registry.components.map(component => component.slug),
  readComponent: slug => readKit(`docs/${slug}.md`),
  readLlms: () => readKit('llms.txt'),
});

// The Kit's full-context file and search index sit beside llms.txt. Build llms-full from this site's
// already-rewritten pages so every link points at kit.revido.co instead of the internal /design hub.
const componentPages = [...files.keys()].filter(path => path.startsWith('components/')).map(path => files.get(path)!.trimEnd());
files.set('llms-full.txt', `${[files.get('llms.txt')!.trimEnd(), ...componentPages].join('\n\n---\n\n')}\n`);
files.set('search-index.json', rewriteKitLinks(readKit('search-index.json')));

rmSync(join(publicDir, 'components'), {recursive: true, force: true});
for (const [path, text] of files) {
  const target = join(publicDir, path);
  mkdirSync(dirname(target), {recursive: true});
  writeFileSync(target, text);
}
// The commit lets the release workflow tell whether the live site is behind; it is only known in a release build.
const commit = process.env.KIT_SITE_COMMIT;
if (commit && !/^[0-9a-f]{40}$/.test(commit)) throw new Error('KIT_SITE_COMMIT must be a full commit SHA');
if (proof) writeFileSync(proofPath, JSON.stringify({...proof, ...(commit ? {commit} : {})}) + '\n');
console.log(`[agent-docs] wrote ${files.size} files to public/ (llms.txt, llms-full.txt, search-index.json + component pages)`);
