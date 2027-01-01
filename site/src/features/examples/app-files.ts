import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import type {WorkflowSlug} from './workflow-examples';

export interface AppFile {path: string; code: string}
const APPS = join(process.cwd(), 'src/features/examples/apps');
const code = (...path: string[]) => readFileSync(join(APPS, ...path), 'utf8').trimEnd();

/** The files of an app as they run on this site, the app itself first. Only for the build: it reads the disk. */
export function appFiles(slug: WorkflowSlug): AppFile[] {
  const rank = (name: string) => ['app.tsx', 'theme.ts', 'data.ts'].indexOf(name);
  const order = (name: string) => name === 'app.tsx' ? 0 : rank(name) === -1 ? 1 : 1 + rank(name);
  const names = readdirSync(join(APPS, slug)).filter(name => /\.tsx?$/.test(name) && !name.includes('.test.')).sort((a, b) => order(a) - order(b) || a.localeCompare(b));
  return [...names.map(name => ({path: `${slug}/${name}`, code: code(slug, name)})), {path: 'shared.tsx', code: code('shared.tsx')}];
}
