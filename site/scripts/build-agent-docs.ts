// Writes llms.txt and components/<slug>.md into public/ from the Markdown the Kit ships, so agents (and the
// "Use with AI" menu) can read every component page as plain Markdown. Generated, git-ignored; runs before build and dev.
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import registry from '@revido-llc/kit/registry.json' with {type: 'json'};
import {renderAgentDocs} from '../src/features/catalog/agent-docs';

const require = createRequire(import.meta.url);
const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const readKit = (path: string) => readFileSync(require.resolve(`@revido-llc/kit/${path}`), 'utf8');

const files = renderAgentDocs({
  slugs: registry.components.map(component => component.slug),
  readComponent: slug => readKit(`docs/${slug}.md`),
  readLlms: () => readKit('llms.txt'),
});

rmSync(join(publicDir, 'components'), {recursive: true, force: true});
for (const [path, text] of files) {
  const target = join(publicDir, path);
  mkdirSync(dirname(target), {recursive: true});
  writeFileSync(target, text);
}
console.log(`[agent-docs] wrote ${files.size} files to public/ (llms.txt + ${files.size - 1} component pages)`);
