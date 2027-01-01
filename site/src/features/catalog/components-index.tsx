'use client';
import {useEffect, useMemo, useRef, useState, type CSSProperties} from 'react';
import {Button, EmptyState, Icon, Link, Menu, MenuItem, MenuSection, MenuTrigger, SearchField, SidebarTrigger} from '@revido/kit';
import {ListFilter} from 'lucide-react';
import {useCatalogQuery} from './catalog-query';
import {JOBS, START_HERE} from './component-jobs';
import {packRows, resultRows, type GalleryRow} from './gallery-layout';
import {IndexCard} from './index-card';
import {DEFAULT_STATE, filterComponents, parseIndexState, requestedJob, serializeIndexState, type IndexComponent, type IndexState} from './index-model';

const STATUS_LABELS = {all: 'Any status', stable: 'Stable only', beta: 'Beta only'} as const;
const sectionId = (job: string) => `job-${job}`;
/** Tab goes on from the group someone jumped to, as it does after an ordinary link to a place on the page. */
const focusGroup = (job: string) => document.getElementById(`${sectionId(job)}-title`)?.focus({preventScroll: true});
const isEditable = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
const countLabel = (count: number) => `${count} ${count === 1 ? 'component' : 'components'}`;

/** The group the reader is in: the last one whose top has passed under the toolbar. */
function useCurrentGroup(isOn: boolean): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    if (!isOn) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const sections = [...document.querySelectorAll<HTMLElement>('[data-job]')];
      const line = window.innerHeight * .4;
      setCurrent(sections.filter(section => section.getBoundingClientRect().top <= line).at(-1)?.dataset.job ?? null);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isOn]);
  return current;
}

function GroupLinks({jobs, current, className = ''}: {jobs: readonly {id: string; short: string}[]; current: string | null; className?: string}) {
  const list = useRef<HTMLUListElement>(null);
  // Keeps the current name in sight where the row is too narrow for all nine.
  useEffect(() => {
    const box = list.current;
    const link = box?.querySelector<HTMLElement>('[aria-current]');
    if (!box) return;
    box.scrollLeft = link ? link.offsetLeft - (box.clientWidth - link.offsetWidth) / 2 : 0;
  }, [current]);
  return <nav aria-label="Groups" className={`gallery-jumps ${className}`}><ul ref={list}>
    {jobs.map(job => <li key={job.id}><Link href={`#${sectionId(job.id)}`} onPress={() => focusGroup(job.id)} underline={false} variant={job.id === current ? 'default' : 'subtle'} aria-current={job.id === current ? 'true' : undefined}>{job.short}</Link></li>)}
  </ul></nav>;
}

function FilterMenu({state, patch}: {state: IndexState; patch: (next: Partial<IndexState>) => void}) {
  const count = Number(state.status !== 'all') + Number(state.showParts);
  return <MenuTrigger>
    <Button variant="outline" size="lg" aria-label={count ? `Filter, ${count} on` : 'Filter'}><Icon as={ListFilter} /><span className="gallery-filter-word">Filter</span>{count ? <span className="gallery-filter-count" aria-hidden="true">{count}</span> : null}</Button>
    <Menu aria-label="Filter" placement="bottom end" shouldCloseOnSelect={false}>
      <MenuSection title="Status" selectionMode="single" disallowEmptySelection selectedKeys={[state.status]} onSelectionChange={keys => patch({status: [...keys][0] as IndexState['status']})}>
        {Object.entries(STATUS_LABELS).map(([id, label]) => <MenuItem key={id} id={id}>{label}</MenuItem>)}
      </MenuSection>
      <MenuSection title="Parts" selectionMode="multiple" selectedKeys={state.showParts ? ['parts'] : []} onSelectionChange={keys => patch({showParts: [...keys].includes('parts')})}>
        <MenuItem id="parts">Show parts of components</MenuItem>
      </MenuSection>
    </Menu>
  </MenuTrigger>;
}

/** Empty places at the end of an open row, each as wide as its last tile where that fits, so its tiles line up with the row above. */
function fillers({rest, items}: GalleryRow): number[] {
  const span = items.at(-1)!.tile.span;
  return rest % span === 0 ? Array.from<number>({length: rest / span}).fill(span) : [rest];
}

function Rows({rows}: {rows: readonly GalleryRow[]}) {
  return <div className="gallery-rows">{rows.map(row => <div key={row.items[0]!.component.slug} className="gallery-row" style={{'--row-height': `${row.height}px`} as CSSProperties}>
    {row.items.map(({component, tile}) => <IndexCard key={component.slug} component={component} tile={tile} />)}
    {fillers(row).map((span, index) => <span key={index} className="gallery-rest" style={{'--span': span} as CSSProperties} aria-hidden="true" />)}
  </div>)}</div>;
}

/**
 * The gallery: one row to search, jump and filter, over groups of live components. The server renders every name, so
 * the page is complete without JavaScript; a shared link's search and filters apply after mount.
 */
export function ComponentsIndex({components}: {components: readonly IndexComponent[]}) {
  const [query, setQuery] = useCatalogQuery();
  const [filters, setFilters] = useState<Omit<IndexState, 'query'>>({status: 'all', showParts: false});
  const [ready, setReady] = useState(false);
  const state = useMemo<IndexState>(() => ({query, ...filters}), [query, filters]);
  const body = useRef<HTMLDivElement>(null);
  const placeBeforeSearch = useRef<number | null>(null);

  useEffect(() => {
    const {query: shared, ...rest} = parseIndexState(window.location.search);
    setQuery(shared);
    setFilters(rest);
    setReady(true);
    const job = requestedJob(window.location.search);
    // One frame later, so the groups of a shared filter are there to scroll to.
    const frame = job ? requestAnimationFrame(() => document.getElementById(sectionId(job))?.scrollIntoView()) : 0;
    return () => cancelAnimationFrame(frame);
  }, [setQuery]);

  // The address bar follows the filters once typing settles. Safari throws a SecurityError after 100 history writes in
  // 30 seconds, so a keystroke-by-keystroke write could take the page down; a refused write only leaves the URL stale.
  useEffect(() => {
    if (!ready) return;
    const search = serializeIndexState(state);
    if (search === window.location.search) return;
    const write = () => {
      stop();
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${search}${window.location.hash}`);
      } catch {
        /* The view still works; only the shareable URL lags behind. */
      }
    };
    // A write while a link is being followed would call that navigation off, so a click on any link writes at once.
    const onClick = (event: MouseEvent) => { if ((event.target as Element).closest?.('a[href]')) write(); };
    const timer = setTimeout(write, 250);
    const stop = () => {
      clearTimeout(timer);
      document.removeEventListener('click', onClick, true);
    };
    document.addEventListener('click', onClick, true);
    return stop;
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

  // Results start at the top of the list, wherever someone was when they began to type. Clearing the search brings them back.
  const isSearching = query.trim() !== '';
  useEffect(() => {
    if (!ready || !body.current) return;
    if (isSearching) {
      placeBeforeSearch.current = window.scrollY;
      if (body.current.getBoundingClientRect().top < 0) body.current.scrollIntoView();
    } else if (placeBeforeSearch.current !== null) {
      window.scrollTo(0, placeBeforeSearch.current);
      placeBeforeSearch.current = null;
    }
  }, [isSearching, ready]);

  const result = useMemo(() => filterComponents(components, state), [components, state]);
  const jobs = result.mode === 'grouped' ? result.groups.map(group => group.job) : JOBS;
  const current = useCurrentGroup(!isSearching);
  const clear = () => {
    setQuery('');
    setFilters({status: DEFAULT_STATE.status, showParts: DEFAULT_STATE.showParts});
  };
  const startHere = START_HERE.flatMap(slug => components.find(item => item.slug === slug) ?? []);

  return <>
    <nav aria-labelledby="start-here" className="gallery-start">
      <h2 id="start-here">Start here</h2>
      <ul>{startHere.map(item => <li key={item.slug}><Link href={`/components/${item.slug}`}>{item.component}</Link></li>)}</ul>
    </nav>
    <GroupLinks jobs={jobs} current={null} className="gallery-groups" />
    <div className="gallery-toolbar">
      <div className="gallery-menu"><SidebarTrigger label="Open components menu" /></div>
      <div className="gallery-search" data-components-search>
        <SearchField size="lg" aria-label="Filter components" placeholder="Search" value={query} onChange={setQuery} maxLength={80} />
      </div>
      {isSearching ? <p className="gallery-found" aria-hidden="true">{countLabel(result.total)}</p> : <GroupLinks jobs={jobs} current={current} />}
      <FilterMenu state={state} patch={next => setFilters(previous => ({...previous, ...next}))} />
    </div>
    <p className="sr-only" role="status" aria-label="Results">{result.total === 0 ? 'No components found' : countLabel(result.total)}</p>

    <div ref={body} className="gallery-body">
      {result.total === 0 ? <EmptyState
        icon="search"
        title={query.trim() ? `Nothing found for “${query.trim()}”` : 'No components with these filters'}
        description="Try another word, or what you want to do with it."
        actionLabel="Clear filters"
        onAction={clear}
      /> : null}
      {result.mode === 'grouped' ? result.groups.map(({job, items}) => <section key={job.id} id={sectionId(job.id)} data-job={job.id} aria-labelledby={`${sectionId(job.id)}-title`} className="gallery-group">
        <header><h2 id={`${sectionId(job.id)}-title`} tabIndex={-1}>{job.label}</h2><p>{job.blurb}</p></header>
        <Rows rows={packRows(items)} />
      </section>) : result.total > 0 ? <section className="gallery-group" aria-label="Matching components"><Rows rows={resultRows(result.items)} /></section> : null}
    </div>
  </>;
}
