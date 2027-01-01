import {execFileSync} from 'node:child_process';
import {describe, expect, it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {lastModifiedFor, newestCommitDates, pageSources, sitemapLastModified} from './lastmod';

// `git log --format=%x00%cI --name-only`, newest commit first.
const LOG = [
  '\u00002026-12-06T10:00:00+01:00', '', 'src/components/button/button.tsx', 'site/src/app/docs/page.tsx', '',
  '\u00002026-11-01T09:00:00+01:00', '', 'src/components/button/button.tsx', 'src/components/button/button.examples.tsx', '',
].join('\n');

describe('sitemap lastmod', () => {
  it('keeps the newest commit date for each file', () => {
    const dates = newestCommitDates(LOG);
    expect(dates.get('src/components/button/button.tsx')).toBe('2026-12-06T10:00:00+01:00');
    expect(dates.get('src/components/button/button.examples.tsx')).toBe('2026-11-01T09:00:00+01:00');
  });

  it('dates a page by the newest file under any of its sources, matching folders by prefix', () => {
    const dates = newestCommitDates(LOG);
    expect(lastModifiedFor(['src/components/button/'], dates)).toBe('2026-12-06T10:00:00+01:00');
    expect(lastModifiedFor(['src/components/button/button.examples.tsx'], dates)).toBe('2026-11-01T09:00:00+01:00');
    // A folder prefix must not match a sibling whose name merely starts the same way.
    expect(lastModifiedFor(['src/components/butt/'], dates)).toBeUndefined();
  });

  it('dates a component page from its own folder and an example from its demo', () => {
    const sources = pageSources({componentSources: {button: 'src/components/button/button.examples.tsx'}});
    expect(sources('/components/button')).toEqual(['src/components/button/']);
    expect(sources('/examples/invoice-review')).toEqual(expect.arrayContaining(['site/src/features/examples/workflow-demo.tsx', 'site/src/features/examples/workflow-examples.ts']));
    expect(sources('/docs')).toEqual(['site/src/app/docs/', 'site/src/features/docs/']);
    expect(sources('/components/unknown')).toEqual([]);
  });

  it('gives no dates at all from a shallow clone, where every file looks edited in its one commit', () => {
    expect(sitemapLastModified({shallow: true, log: LOG, componentSources: {}})).toBeUndefined();
  });

  it('matches git for a real component folder, or gives no dates where git cannot be trusted', () => {
    const run = (...args: string[]) => execFileSync('git', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim();
    const button = registry.components.find(component => component.slug === 'button')!;
    const dated = sitemapLastModified({componentSources: {button: button.source}});
    let shallow: string;
    try {
      shallow = run('rev-parse', '--is-shallow-repository');
    } catch {
      shallow = 'unusable'; // CI's container refuses the checkout as "dubious ownership".
    }
    if (shallow !== 'false') {
      // CI checks out one commit, or git refuses the checkout: the sitemap must then carry no dates at all.
      expect(dated).toBeUndefined();
      return;
    }
    // `:/` anchors the pathspec at the repository root; vitest runs from site/.
    expect(dated?.('/components/button')).toBe(run('log', '-1', '--format=%cI', '--', ':/src/components/button'));
  });
});
