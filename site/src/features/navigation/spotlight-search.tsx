'use client';

import {useEffect, useState} from 'react';
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  Button, CommandTrigger, formatShortcut, Icon, useShortcut,
} from '@revido-llc/kit';
import {ArrowUpRight, Blocks, FileText, X} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {categoryLabel} from '../catalog/browse';
import {searchComponents, type SearchComponent} from '../catalog/search';

const shortcutKey = 'mod+k';
const pages = [
  {slug:'components', component:'Components', description:'Browse the component catalog', category:'catalog', href:'/components'},
  {slug:'examples', component:'Examples', description:'Try ready-made pages', category:'starters', href:'/examples'},
  {slug:'quickstart', component:'Quickstart', description:'Install and set up Kit in React', category:'docs', href:'/docs'},
  {slug:'builder', component:'Page builder', description:'Build a React page by chatting', category:'studio', href:'/build'},
  {slug:'coding-agents', component:'Coding agent guide', description:'Use Kit with Codex, Claude Code, and Cursor', category:'docs', href:'/docs#coding-agents'},
  {slug:'revos', component:'RevOS', description:'See a real project using Kit', category:'showcase', href:'/#revos'},
];
const suggested = ['button', 'data-table', 'editor'];

export function SpotlightSearch({components}: {components: readonly SearchComponent[]}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [shortcut, setShortcut] = useState('Ctrl+K');
  const router = useRouter();

  useEffect(() => setShortcut(formatShortcut(shortcutKey)), []);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setQuery('');
  }

  useShortcut(shortcutKey, () => onOpenChange(!open));

  const searching = open && Boolean(query.trim());
  const matchingPages = searching ? searchComponents(query, pages) : pages.slice(0, 4);
  const matchingComponents = searching
    ? searchComponents(query, components).slice(0, 20)
    : suggested.flatMap(slug => components.find(component => component.slug === slug) ?? []);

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
        {matchingComponents.length > 0 && <CommandGroup heading={searching ? 'Components' : 'Popular components'}>
          {matchingComponents.map(component => <CommandItem
            key={component.slug}
            value={`/components/${component.slug}`}
            leading={{kind:'icon', icon:<Icon as={Blocks} size="sm" tone="primary" />}}
            description={searching ? component.description : undefined}
            trailing={<span className="text-2xs text-foreground-secondary">{categoryLabel(component.category)}</span>}
            onSelect={() => router.push(`/components/${component.slug}`)}
          >{component.component}</CommandItem>)}
        </CommandGroup>}
      </CommandList>
    </CommandDialog>
  </>;
}
