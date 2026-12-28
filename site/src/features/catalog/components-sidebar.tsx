'use client';
import {useEffect, useMemo, useState, type ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {Icon, PageContent, SearchField, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarSection, SidebarTrigger} from '@revido/kit';
import {ChartColumn, ClipboardList, Compass, Layers, MessageCircle, MessageSquare, MousePointer2, PanelTop, Table2, type LucideIcon} from 'lucide-react';
import type {JobId} from './component-jobs';
import {railOrder, type IndexComponent} from './index-model';
import {searchComponents} from './search';

const jobIcons: Readonly<Record<JobId, LucideIcon>> = {
  'take-actions': MousePointer2,
  'collect-input': ClipboardList,
  'show-records': Table2,
  'chart-and-measure': ChartColumn,
  'chat-and-assistants': MessageSquare,
  navigate: Compass,
  'structure-a-page': PanelTop,
  'feedback-and-status': MessageCircle,
  'layer-on-top': Layers,
};

const partsLabel = (count: number) => `${count} ${count === 1 ? 'part' : 'parts'}`;

// The SidebarProvider has to contain the phone menu button, the rail and the page, so the shell owns all three.
export function ComponentsShell({components, children}: {components: readonly IndexComponent[]; children: ReactNode}) {
  const pathname = usePathname();
  // On the index the toolbar's filter is the search, so the rail does not offer a second one.
  const onIndex = /^\/components\/?$/.test(pathname);
  const activeSlug = /^\/components\/([^/]+)\/?$/.exec(pathname)?.[1] ?? null;
  const active = components.find(item => item.slug === activeSlug) ?? null;
  const activeJob = active?.job ?? null;
  // A component's parts show beneath it only while it, or one of those parts, is the current page.
  const disclosedParent = active ? active.parent?.slug ?? active.slug : null;
  const groups = useMemo(() => railOrder(components).map(group => ({job: group.job, items: group.entries.filter(entry => !entry.isPart)})), [components]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(activeJob ? [activeJob] : []));

  // A deep link or any navigation (even within a job the reader collapsed) opens the job of the current component.
  useEffect(() => {
    if (activeJob) setOpen(previous => (previous.has(activeJob) ? previous : new Set(previous).add(activeJob)));
  }, [activeJob, activeSlug]);
  // Bring the current item into view once its job is open (the frame lets the section render first). Only the rail's
  // own scroll area moves: scrollIntoView would also scroll the page.
  useEffect(() => {
    if (!activeSlug) return;
    const frame = requestAnimationFrame(() => {
      const item = document.querySelector('[data-slot="sidebar-item"][aria-current="page"]');
      const box = item?.closest('[data-slot="sidebar-content"]');
      if (!item || !(box instanceof HTMLElement)) return;
      const itemBox = item.getBoundingClientRect();
      const areaBox = box.getBoundingClientRect();
      if (itemBox.top < areaBox.top) box.scrollTop -= areaBox.top - itemBox.top + 8;
      else if (itemBox.bottom > areaBox.bottom) box.scrollTop += itemBox.bottom - areaBox.bottom + 8;
    });
    return () => cancelAnimationFrame(frame);
  }, [activeSlug]);

  const results = query.trim() ? searchComponents(query, components) : null;
  // A component with parts says how many: a quiet count for the eye, and the same words in the link's name for a screen
  // reader (the Kit's own `count` is an attention pill meant for unread items, and its label never reaches the link).
  const link = (entry: {slug: string; component: string}, partCount = 0) => (
    <SidebarItem
      key={entry.slug}
      href={`/components/${entry.slug}`}
      isActive={entry.slug === activeSlug}
      badge={partCount > 0 ? <span className="catalog-part-count" aria-hidden="true">{partCount}</span> : undefined}
    >
      {entry.component}{partCount > 0 ? <span className="sr-only">, {partsLabel(partCount)}</span> : null}
    </SidebarItem>
  );
  const realLink = (entry: IndexComponent) => <div key={entry.slug} className="catalog-item">
    {link(entry, entry.parts.length)}
    {entry.slug === disclosedParent && entry.parts.length > 0 && (
      <div className="catalog-part-links" role="group" aria-label={`Parts of ${entry.component}`}>
        {entry.parts.map(part => link({slug: part.slug, component: part.name}))}
      </div>
    )}
  </div>;
  const setJobOpen = (job: string, next: boolean) => setOpen(previous => {
    const updated = new Set(previous);
    if (next) updated.add(job); else updated.delete(job);
    return updated;
  });

  return <SidebarProvider>
    <div className="components-frame"><div className="components-shell">
      <Sidebar aria-label="Components" className="components-rail">
        <div className="catalog-sidebar">
          {onIndex ? null : (
            <SidebarHeader>
              <SearchField className="w-full" aria-label="Search components" size="compact" value={query} onChange={setQuery} placeholder="Search components" />
            </SidebarHeader>
          )}
          <SidebarContent>
            {results && !onIndex ? (results.length
              ? <SidebarGroup label="Results">{results.map(entry => link(entry))}</SidebarGroup>
              : <p className="components-empty" role="status">No components found.</p>
            ) : <div className="catalog-sections">
              {groups.map(group => <SidebarSection
                key={group.job.id}
                label={group.job.label}
                icon={<Icon as={jobIcons[group.job.id]} tone="primary" />}
                isActive={group.job.id === activeJob}
                expanded={open.has(group.job.id)}
                onExpandedChange={next => setJobOpen(group.job.id, next)}
              >
                <div className="catalog-section-links">{group.items.map(realLink)}</div>
              </SidebarSection>)}
            </div>}
          </SidebarContent>
        </div>
      </Sidebar>
      <div className="components-main">
        <PageContent className="catalog-content">
          <nav aria-label="Browse components" className="components-mobilebar"><SidebarTrigger label="Open components menu" /><span>Browse components</span></nav>
          {children}
        </PageContent>
      </div>
    </div></div>
  </SidebarProvider>;
}
