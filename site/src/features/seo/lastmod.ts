import {execFileSync} from 'node:child_process';

/**
 * Sitemap `lastmod` from git: each page is dated by the newest commit that touched the source holding its content.
 * Bing schedules recrawls from lastmod and Google ignores it once it proves unreliable, so a wrong date is worse than
 * none: a shallow clone (CI checks out one commit) or a build without git gets no dates at all.
 */

/** Repository paths are relative to the repository root. A trailing slash marks a folder, matched by prefix. */
type Sources = (path: string) => string[];

/** Parses `git log --format=%x00%cI --name-only` (newest first) into each file's newest commit date. */
export function newestCommitDates(log: string): Map<string, string> {
  const dates = new Map<string, string>();
  for (const commit of log.split('\u0000').slice(1)) {
    const [date, ...files] = commit.split('\n').map(line => line.trim()).filter(Boolean);
    for (const file of files) if (!dates.has(file)) dates.set(file, date);
  }
  return dates;
}

/** The newest date among files under any of the sources, or undefined when none were committed. */
export function lastModifiedFor(sources: readonly string[], dates: ReadonlyMap<string, string>): string | undefined {
  let newest: string | undefined;
  for (const [file, date] of dates) {
    if (!sources.some(source => source.endsWith('/') ? file.startsWith(source) : file === source)) continue;
    if (!newest || Date.parse(date) > Date.parse(newest)) newest = date;
  }
  return newest;
}

const EXAMPLE_SOURCES = ['site/src/features/examples/workflow-demo.tsx', 'site/src/features/examples/workflow-examples.ts', 'site/src/app/examples/[workflow]/', 'site/src/features/examples/apps/'];
const PAGE_SOURCES: Record<string, string[]> = {
  '/': ['site/src/app/page.tsx', 'site/src/features/home/'],
  '/components': ['src/components/'],
  '/examples': ['site/src/app/examples/', 'site/src/features/examples/'],
  '/colors': ['site/src/app/colors/', 'site/src/features/colors/'],
  '/playground': ['site/src/app/playground/', 'site/src/features/playground/'],
  '/docs': ['site/src/app/docs/', 'site/src/features/docs/'],
  '/build': ['site/src/app/build/'],
};

/** Where each sitemap page's content lives. A component page is its component's folder (code, docs and examples). */
export function pageSources({componentSources}: {componentSources: Readonly<Record<string, string>>}): Sources {
  return path => {
    if (PAGE_SOURCES[path]) return PAGE_SOURCES[path];
    const component = path.match(/^\/components\/([^/]+)$/)?.[1];
    if (component) {
      const source = componentSources[component];
      return source ? [source.slice(0, source.lastIndexOf('/') + 1)] : [];
    }
    return path.startsWith('/examples/') ? EXAMPLE_SOURCES : [];
  };
}

function git(args: string[], cwd?: string): string | undefined {
  try {
    return execFileSync('git', args, {cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore']});
  } catch {
    return undefined;
  }
}

/**
 * Returns a lookup from sitemap path to lastmod, or undefined when git cannot give trustworthy dates. `shallow` and `log`
 * default to asking git and exist so tests can supply them.
 */
export function sitemapLastModified({componentSources, shallow, log}: {componentSources: Readonly<Record<string, string>>; shallow?: boolean; log?: string}): ((path: string) => string | undefined) | undefined {
  const root = log === undefined ? git(['rev-parse', '--show-toplevel'])?.trim() : undefined;
  if (log === undefined && !root) return undefined;
  if (shallow ?? git(['rev-parse', '--is-shallow-repository'], root)?.trim() !== 'false') return undefined;
  const history = log ?? git(['log', '--format=%x00%cI', '--name-only', '--', 'src', 'site/src'], root);
  if (!history) return undefined;
  const dates = newestCommitDates(history);
  const sources = pageSources({componentSources});
  return path => lastModifiedFor(sources(path), dates);
}
