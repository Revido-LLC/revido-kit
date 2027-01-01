'use client';
import {useEffect, useId, useMemo, useRef, type ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {Button, Icon, PageContent, SearchField, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, useSidebar} from '@revido/kit';
import {LayoutList} from 'lucide-react';
import {CatalogQueryProvider, useCatalogQuery} from './catalog-query';
import {namesMatching, railOrder, type IndexComponent} from './index-model';

const partsLabel = (count: number) => `${count} ${count === 1 ? 'part' : 'parts'}`;
const INDEX_PATH = /^\/components\/?$/;

/** Moves the rail's own scroll area only as far as needed. scrollIntoView would scroll the page as well. */
function revealCurrent(list: HTMLElement | null) {
  const item = list?.querySelector('[aria-current="page"]');
  const box = item?.closest('[data-slot="sidebar-content"]');
  if (!item || !(box instanceof HTMLElement)) return;
  const itemBox = item.getBoundingClientRect();
  const areaBox = box.getBoundingClientRect();
  if (itemBox.top >= areaBox.top && itemBox.bottom <= areaBox.bottom) return;
  box.scrollTop += itemBox.top - areaBox.top - areaBox.height / 3;
}

/** Opens the list of names on a phone. It says so in words: the three lines beside the logo are the menu of the site. */
export function AllComponentsButton({size = 'md'}: {size?: 'md' | 'lg'}) {
  const {mobileOpen, toggleMobile} = useSidebar();
  return <Button variant="outline" size={size} aria-haspopup="dialog" aria-expanded={mobileOpen} onPress={toggleMobile}><Icon as={LayoutList} />All components</Button>;
}

/** Every component by name under its group. All of it is always there: nothing to open, and the browser's own find works. */
function ComponentNames({components, activeSlug, withSearch}: {components: readonly IndexComponent[]; activeSlug: string | null; withSearch: boolean}) {
  const [query, setQuery] = useCatalogQuery();
  const {isMobile} = useSidebar();
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const active = components.find(item => item.slug === activeSlug) ?? null;
  // A component's parts show beneath it only while it, or one of those parts, is the current page.
  const disclosedParent = active ? active.parent?.slug ?? active.slug : null;
  const groups = useMemo(() => railOrder(components), [components]);
  const matches = useMemo(() => namesMatching(components, query), [components, query]);

  // Runs for a new page, for a cleared search and when the phone's sheet opens, which mounts this list anew.
  const isSearching = matches !== null;
  useEffect(() => {
    if (!activeSlug || isSearching) return;
    const frame = requestAnimationFrame(() => revealCurrent(list.current));
    return () => cancelAnimationFrame(frame);
  }, [activeSlug, isSearching]);

  const link = (slug: string, name: string, partCount = 0) => <SidebarItem key={slug} href={`/components/${slug}`} isActive={slug === activeSlug}>
    {name}{partCount > 0 ? <span className="sr-only">, {partsLabel(partCount)}</span> : null}
  </SidebarItem>;
  const shown = groups.map(({job, entries}) => ({job, entries: entries.filter(entry => matches
    ? matches.has(entry.slug)
    : !entry.isPart)})).filter(group => group.entries.length > 0);

  return <div ref={list} className="catalog-sidebar">
    {withSearch || isMobile ? <SidebarHeader>
      <SearchField className="w-full" aria-label="Search components" value={query} onChange={setQuery} placeholder="Find a component" />
    </SidebarHeader> : null}
    <SidebarContent aria-label="All components">
      {shown.length === 0 ? <p className="catalog-none" role="status">No components found.</p> : null}
      {/* Named groups, not headings: the list comes before the page's own title, and the outline of the page starts there. */}
      {shown.map(({job, entries}) => <SidebarGroup key={job.id} role="group" aria-labelledby={`${id}-${job.id}`}>
        <p id={`${id}-${job.id}`} className="catalog-group-name">{job.label}</p>
        {entries.map(entry => matches || entry.slug !== disclosedParent || entry.parts.length === 0
          ? link(entry.slug, entry.component, matches ? 0 : entry.parts.length)
          : <div key={entry.slug} className="catalog-item">
            {link(entry.slug, entry.component, entry.parts.length)}
            <div className="catalog-part-links" role="group" aria-label={`Parts of ${entry.component}`}>{entry.parts.map(part => link(part.slug, part.name))}</div>
          </div>)}
      </SidebarGroup>)}
    </SidebarContent>
  </div>;
}

/** The frame of all component pages. It stays mounted between them, which is why the rail keeps its place. */
export function ComponentsShell({components, children}: {components: readonly IndexComponent[]; children: ReactNode}) {
  const pathname = usePathname();
  const onIndex = INDEX_PATH.test(pathname);
  const activeSlug = /^\/components\/([^/]+)\/?$/.exec(pathname)?.[1] ?? null;

  return <CatalogQueryProvider><SidebarProvider>
    <div className="components-frame"><div className="components-shell">
      <Sidebar aria-label="Components" className="components-rail">
        {/* The gallery's search field also narrows these names, so next to it a second field would be one too many. The phone's sheet covers that field and has its own. */}
        <ComponentNames components={components} activeSlug={activeSlug} withSearch={!onIndex} />
      </Sidebar>
      <div className="components-main">
        <PageContent className="catalog-content">
          {/* The gallery has this button in its own toolbar. */}
          {onIndex ? null : <nav aria-label="Browse components" className="components-mobilebar"><AllComponentsButton /></nav>}
          {children}
        </PageContent>
      </div>
    </div></div>
  </SidebarProvider></CatalogQueryProvider>;
}
