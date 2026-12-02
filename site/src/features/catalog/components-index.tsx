'use client';
import {useEffect, useMemo, useState} from 'react';
import {Button, SearchField, SegmentedControl, Switch} from '@revido/kit';
import {BrandGuideDialog} from '../brand/brand-guide';
import {AppearancePanel, appearanceLabel} from '../navigation/appearance-panel';
import {useStudio} from '../studio/provider';
import {JOBS, START_HERE, type JobId} from './component-jobs';
import {IndexCard} from './index-card';
import {DEFAULT_STATE, filterComponents, jobCounts, parseIndexState, serializeIndexState, type IndexComponent, type IndexState} from './index-model';

const statusOptions = [
  {value: 'all', label: 'All'},
  {value: 'stable', label: 'Stable'},
  {value: 'beta', label: 'Beta'},
] as const;

const isEditable = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * The components index: search, job and status filters, a Start here row, and the site's appearance controls, over the
 * list the server rendered. The first render is the default (everything listed) so the static page already holds every
 * real component; the URL's filters apply after mount and are written back with replaceState.
 */
export function ComponentsIndex({components}: {components: readonly IndexComponent[]}) {
  const {brand, setBrand, theme, toggleTheme} = useStudio();
  const [state, setState] = useState<IndexState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const [adjusting, setAdjusting] = useState(false);

  useEffect(() => {
    setState(parseIndexState(window.location.search));
    setReady(true);
  }, []);
  // The address bar follows the filters once typing settles. Safari throws a SecurityError after 100 history writes in
  // 30 seconds, so a keystroke-by-keystroke write could take the page down; a refused write only leaves the URL stale.
  useEffect(() => {
    if (!ready) return;
    const search = serializeIndexState(state);
    if (search === window.location.search) return;
    const timer = setTimeout(() => {
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${search}${window.location.hash}`);
      } catch {
        /* The view still works; only the shareable URL lags behind. */
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [state, ready]);
  // "/" jumps to the search field from anywhere that is not already a text field.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || isEditable(event.target)) return;
      const input = document.querySelector<HTMLInputElement>('[data-components-search] input');
      if (!input) return;
      event.preventDefault();
      input.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const patch = (next: Partial<IndexState>) => setState(previous => ({...previous, ...next}));
  const result = useMemo(() => filterComponents(components, state), [components, state]);
  const counts = useMemo(() => jobCounts(components, state), [components, state]);
  const startHere = useMemo(() => START_HERE.flatMap(slug => components.find(item => item.slug === slug) ?? []), [components]);
  const isDefault = !state.query.trim() && state.job === 'all' && state.status === 'all';
  const announcement = result.total === 0 ? `No components match "${state.query.trim()}"` : `${result.total} components`;

  const jobOptions = [{value: 'all', label: `All ${counts.all}`}, ...JOBS.map(job => ({value: job.id, label: `${job.short} ${counts[job.id]}`}))];

  return <>
    <div className="components-toolbar">
      <div className="components-toolbar-row">
        <div className="components-search" data-components-search>
          <SearchField aria-label="Filter components" placeholder="Filter by name or what it does, or press /" value={state.query} onChange={query => patch({query})} maxLength={80} />
        </div>
        <div className="components-appearance">
          <span className="components-appearance-label">Showing in {appearanceLabel(brand)}</span>
          <AppearancePanel compact brand={brand} setBrand={setBrand} theme={theme} toggleTheme={toggleTheme} onFineTune={() => setAdjusting(true)} />
        </div>
      </div>
      <div className="components-toolbar-row">
        <div className="components-jobs">
          <SegmentedControl aria-label="Filter by job" size="sm" value={state.job} onChange={job => patch({job: job as JobId | 'all'})} options={jobOptions} />
        </div>
        <div className="components-filters">
          <SegmentedControl aria-label="Status" size="sm" value={state.status} onChange={status => patch({status})} options={statusOptions} />
          <Switch isSelected={state.showParts} onChange={showParts => patch({showParts})}>Show parts</Switch>
        </div>
      </div>
    </div>
    <p className="components-status" role="status" aria-label="Results">{announcement}</p>

    {isDefault && startHere.length > 0 && (
      <section className="components-start" aria-labelledby="start-here">
        <div className="components-category-head">
          <h2 id="start-here">Start here</h2>
          <span>The twelve most people reach for first</span>
        </div>
        <div className="components-grid components-grid-large">
          {startHere.map(item => <IndexCard key={item.slug} component={item} size="large" />)}
        </div>
      </section>
    )}

    {result.total === 0 && (
      <div className="components-empty-state">
        <p>{state.query.trim() ? <>No components match <strong>&ldquo;{state.query.trim()}&rdquo;</strong>.</> : 'No components match these filters.'}</p>
        <Button variant="outline" onPress={() => setState(DEFAULT_STATE)}>Clear filters</Button>
      </div>
    )}

    {result.mode === 'grouped' && result.groups.map(group => (
      <section key={group.job.id} data-job={group.job.id} aria-labelledby={`job-${group.job.id}`} className="components-category">
        <div className="components-category-head">
          <h2 id={`job-${group.job.id}`}>{group.job.label}</h2>
          <span>{group.items.length}</span>
        </div>
        <p className="components-category-blurb">{group.job.blurb}</p>
        <div className="components-grid">
          {group.items.map(item => <IndexCard key={item.slug} component={item} />)}
        </div>
      </section>
    ))}

    {result.mode === 'ranked' && result.items.length > 0 && (
      <section className="components-category components-results" aria-label="Matching components">
        <div className="components-grid">
          {result.items.map(item => <IndexCard key={item.slug} component={item} />)}
        </div>
      </section>
    )}

    <BrandGuideDialog isOpen={adjusting} onOpenChange={setAdjusting} value={brand} onChange={setBrand} />
  </>;
}
