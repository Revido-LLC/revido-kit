'use client';
import {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {SearchField, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarSection, SidebarTrigger} from '@revido-llc/kit';
import {groupByCategory, type BrowseComponent} from './browse';
import {searchComponents} from './search';

// The SidebarProvider has to contain the phone menu button, the rail and the page, so the shell owns all three.
export function ComponentsShell({components, children}: {components: readonly BrowseComponent[]; children: ReactNode}) {
  const pathname = usePathname();
  const activeSlug = /^\/components\/([^/]+)\/?$/.exec(pathname)?.[1] ?? null;
  const activeCategory = components.find(item => item.slug === activeSlug)?.category ?? null;
  const groups = useMemo(() => groupByCategory(components), [components]);
  const shellRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(activeCategory ? [activeCategory] : []));

  // A deep link or any navigation (even within a category the reader collapsed) opens the category of the current component.
  useEffect(() => {
    if (activeCategory) setOpen(previous => (previous.has(activeCategory) ? previous : new Set(previous).add(activeCategory)));
  }, [activeCategory, activeSlug]);
  // Bring the current item into view once its category is open (the frame lets the section render first). Only the rail's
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
  // The rail sticks to the very top once the site header has scrolled away, and fills exactly the visible height
  // until then: its height follows how much of the header is still on screen.
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const header = document.querySelector('header.nav');
    let frame = 0;
    const update = () => {
      frame = 0;
      shell.style.setProperty('--rail-offset', `${header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 0}px`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  const results = query.trim() ? searchComponents(query, [...components]) : null;
  const item = (entry: BrowseComponent) => <SidebarItem key={entry.slug} href={`/components/${entry.slug}`} isActive={entry.slug === activeSlug}>{entry.component}</SidebarItem>;
  const setCategoryOpen = (category: string, next: boolean) => setOpen(previous => {
    const updated = new Set(previous);
    if (next) updated.add(category); else updated.delete(category);
    return updated;
  });

  return <SidebarProvider>
    <div ref={shellRef} className="components-shell">
      <Sidebar aria-label="Components" className="components-rail">
        <SidebarHeader>
          <SearchField aria-label="Search components" size="compact" value={query} onChange={setQuery} placeholder="Search components" />
        </SidebarHeader>
        <SidebarContent>
          {results
            ? results.length
              ? <SidebarGroup label="Results">{results.map(item)}</SidebarGroup>
              : <p className="components-empty" role="status">No components found.</p>
            : groups.map(group => <SidebarSection key={group.category} label={group.label} expanded={open.has(group.category)} onExpandedChange={next => setCategoryOpen(group.category, next)}>{group.components.map(item)}</SidebarSection>)}
        </SidebarContent>
      </Sidebar>
      <div className="components-main">
        <div className="components-mobilebar"><SidebarTrigger label="Open components menu" /><span>Components</span></div>
        {children}
      </div>
    </div>
  </SidebarProvider>;
}
