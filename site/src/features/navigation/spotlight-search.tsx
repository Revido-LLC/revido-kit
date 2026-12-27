'use client';

import {useEffect, useRef, useState} from 'react';
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  Button, CommandTrigger, formatShortcut, Icon, useShortcut,
} from '@revido/kit';
import {ArrowUpRight, Blocks, FileText, X} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {categoryLabel} from '../catalog/browse';
import {RegistryText} from '../catalog/registry-text';
import {searchComponents, type SearchComponent} from '../catalog/search';

const shortcutKey = 'mod+k';
const pages = [
  {slug:'components', component:'Components', description:'Browse the component catalog', category:'catalog', href:'/components'},
  {slug:'examples', component:'Examples', description:'Try ready-made pages', category:'starters', href:'/examples'},
  {slug:'colors', component:'Colors', description:'Choose a few colors and get every shade, hover, border and text color', category:'starters', href:'/colors'},
  {slug:'playground', component:'Theme editor', description:'Click any part of an app and make it look like yours', category:'starters', href:'/playground'},
  {slug:'quickstart', component:'Quickstart', description:'Install and set up Kit in React', category:'docs', href:'/docs'},
  {slug:'builder', component:'Page builder', description:'Build a React page by chatting', category:'studio', href:'/build'},
  {slug:'coding-agents', component:'Coding agent guide', description:'Use Kit with Codex, Claude Code, and Cursor', category:'docs', href:'/docs#coding-agents'},
  {slug:'revos', component:'RevOS', description:'See a real project using Kit', category:'showcase', href:'/#revos'},
];
const suggested = ['button', 'data-table', 'editor'];

/** One entry of the optional /search-index.json: a docs page, guide or prose section the build may publish. */
export type SearchDoc = {title: string; href: string; description: string; searchText: string; category: string};

const firstString = (entry: Record<string, unknown>, keys: readonly string[]): string | undefined => {
  for (const key of keys) {
    const value = entry[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
};

function toSearchDoc(entry: unknown): SearchDoc | null {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
  const record = entry as Record<string, unknown>;
  const title = firstString(record, ['title', 'name', 'heading', 'label']);
  const explicitHref = firstString(record, ['href', 'url', 'path']);
  const slug = firstString(record, ['slug']);
  const section = firstString(record, ['section']);
  const href = explicitHref ?? (slug ? (section === 'Guides' ? `/docs` : `/components/${slug}`) : undefined);
  if (!title || !href?.startsWith('/')) return null;
  const description = firstString(record, ['description', 'summary', 'excerpt']) ?? '';
  const category = firstString(record, ['category', 'kind', 'type', 'section']) ?? 'docs';
  const keywords = Array.isArray(record.keywords)
    ? record.keywords.filter((word): word is string => typeof word === 'string').join(' ')
    : firstString(record, ['keywords']);
  const body = firstString(record, ['text', 'content', 'body']);
  // Everything searchable, while the displayed description stays short.
  const searchText = [title, description, keywords, body].filter(Boolean).join(' ').slice(0, 4000);
  return {title, href, description, searchText, category};
}

/** Tolerant reader for the index: a bare array, or an object holding documents/pages/items/entries. */
export function toSearchDocs(payload: unknown): SearchDoc[] {
  const list = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object'
      ? ['documents', 'pages', 'items', 'entries'].map(key => (payload as Record<string, unknown>)[key]).find(Array.isArray)
      : undefined;
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  return list.flatMap(entry => {
    const doc = toSearchDoc(entry);
    if (!doc || seen.has(doc.href)) return [];
    seen.add(doc.href);
    return [doc];
  });
}

export function SpotlightSearch({components}: {components: readonly SearchComponent[]}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [shortcut, setShortcut] = useState('Ctrl+K');
  const [docs, setDocs] = useState<SearchDoc[]>([]);
  const docsRequested = useRef(false);
  const router = useRouter();

  useEffect(() => setShortcut(formatShortcut(shortcutKey)), []);

  // The docs index is optional and only needed once someone searches: load it on first open and keep the
  // page/component results when it is missing or malformed.
  useEffect(() => {
    if (!open || docsRequested.current) return;
    docsRequested.current = true;
    fetch('/search-index.json')
      .then(response => (response.ok ? response.json() : []))
      .then(payload => setDocs(toSearchDocs(payload)))
      .catch(() => undefined);
  }, [open]);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setQuery('');
  }

  useShortcut(shortcutKey, () => onOpenChange(!open));

  const searching = open && Boolean(query.trim());
  const matchingPages = searching ? searchComponents(query, pages) : pages.slice(0, 5);
  const matchingComponents = searching
    ? searchComponents(query, components).slice(0, 20)
    : suggested.flatMap(slug => components.find(component => component.slug === slug) ?? []);
  const knownHrefs = new Set([...pages.map(page => page.href), ...components.map(component => `/components/${component.slug}`)]);
  const matchingDocs = searching
    ? searchComponents(query, docs
        .filter(doc => !knownHrefs.has(doc.href))
        .map(doc => ({...doc, slug: doc.href, component: doc.title, description: doc.searchText})))
        .slice(0, 12)
    : [];


  return <>
    <CommandTrigger
      className="site-search-trigger"
      label="Search"
      aria-label="Search site"
      aria-expanded={open}
      aria-keyshortcuts={shortcut.startsWith('⌘') ? 'Meta+K' : 'Control+K'}
      shortcut={shortcut}
      size="md"
      onPress={() => onOpenChange(true)}
    />
    <CommandDialog label="Search site" className="site-spotlight" isOpen={open} onOpenChange={onOpenChange} shouldFilter={false}>
      <div className="spotlight-field">
        <CommandInput className="spotlight-input" value={query} onValueChange={setQuery} placeholder="Find components and docs…" />
        <Button variant="ghost" size="icon-sm" aria-label="Close search" onPress={() => onOpenChange(false)}>
          <Icon as={X} size="sm" />
        </Button>
      </div>
      <CommandList label="Search results" className="site-search-results">
        <CommandEmpty>No results found.</CommandEmpty>
        {matchingPages.length > 0 && <CommandGroup heading="Pages">
          {matchingPages.map(page => <CommandItem
            key={page.slug}
            value={page.href}
            leading={{kind:'icon', icon:<Icon as={FileText} size="sm" tone="primary" />}}
            trailing={<Icon as={ArrowUpRight} size="xs" tone="secondary" />}
            onSelect={() => router.push(page.href)}
          >{page.component}</CommandItem>)}
        </CommandGroup>}
        {matchingDocs.length > 0 && <CommandGroup heading="Docs">
          {matchingDocs.map(doc => <CommandItem
            key={doc.href}
            value={doc.href}
            leading={{kind:'icon', icon:<Icon as={FileText} size="sm" tone="primary" />}}
            description={doc.description || undefined}
            trailing={<Icon as={ArrowUpRight} size="xs" tone="secondary" />}
            onSelect={() => router.push(doc.href)}
          >{doc.title}</CommandItem>)}
        </CommandGroup>}
        {matchingComponents.length > 0 && <CommandGroup heading={searching ? 'Components' : 'Popular components'}>
          {matchingComponents.map(component => <CommandItem
            key={component.slug}
            value={`/components/${component.slug}`}
            leading={{kind:'icon', icon:<Icon as={Blocks} size="sm" tone="primary" />}}
            description={searching ? <RegistryText links={false}>{component.description}</RegistryText> : undefined}
            trailing={<span className="text-2xs text-foreground-secondary">{categoryLabel(component.category)}</span>}
            onSelect={() => router.push(`/components/${component.slug}`)}
          >{component.component}</CommandItem>)}
        </CommandGroup>}
      </CommandList>
    </CommandDialog>
  </>;
}
