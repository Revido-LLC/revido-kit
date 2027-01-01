'use client';

import {useEffect, useMemo, useState, useSyncExternalStore} from 'react';
import {
  Button, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandTrigger, Dialog, Icon, Kbd, formatShortcut, useShortcut,
} from '@revido/kit';
import {Blocks, FileText, LayoutGrid, Moon, PanelsTopLeft, Sun, X, type LucideIcon} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {categoryLabel} from '../catalog/browse';
import {RegistryText} from '../catalog/registry-text';
import type {SearchComponent} from '../catalog/search';
import {componentEntries, searchSite, startGroups, type SearchEntry, type SearchKind} from './search-model';
import {SearchPreview} from './search-preview';
import {clearRecents, loadRecents, rememberRecent} from './search-recents';

const shortcutKey = 'mod+k';
const ICONS: Record<SearchKind, LucideIcon> = {component: Blocks, page: PanelsTopLeft, docs: FileText, example: LayoutGrid};
const MODE_ACTION = 'action:mode';
const wideQuery = '(width >= 60rem)';
const subscribeWide = (onChange: () => void) => {
  const query = matchMedia(wideQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

interface SpotlightSearchProps {components: readonly SearchComponent[]; theme: 'light' | 'dark'; toggleTheme: () => void}

export function SpotlightSearch({components, theme, toggleTheme}: SpotlightSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState('');
  const [recents, setRecents] = useState<string[]>([]);
  const [shortcut, setShortcut] = useState('Ctrl+K');
  const wide = useSyncExternalStore(subscribeWide, () => matchMedia(wideQuery).matches, () => false);
  const router = useRouter();

  useEffect(() => setShortcut(formatShortcut(shortcutKey)), []);

  const entries = useMemo(() => componentEntries(components), [components]);
  const searching = Boolean(query.trim());
  const groups = useMemo(() => !open ? [] : searching ? searchSite(query, entries) : startGroups(entries, recents), [open, searching, query, entries, recents]);
  const results = useMemo(() => groups.flatMap(group => group.entries), [groups]);
  const modeMatches = !searching || /^(dark|light|theme|mode|appearance|night)/i.test(query.trim());
  // The first result is highlighted until an arrow key or the pointer chooses another one that is still listed.
  const first = results[0]?.href ?? (modeMatches ? MODE_ACTION : '');
  const highlighted = results.some(entry => entry.href === chosen) || (chosen === MODE_ACTION && modeMatches) ? chosen : first;
  const entry = results.find(item => item.href === highlighted);

  function onOpenChange(next: boolean) {
    setOpen(next);
    setQuery('');
    setChosen('');
    if (next) setRecents(loadRecents());
  }
  function search(next: string) {
    setQuery(next);
    setChosen('');
  }
  function go({href}: SearchEntry) {
    rememberRecent(href);
    onOpenChange(false);
    router.push(href);
  }

  useShortcut(shortcutKey, () => onOpenChange(!open));

  const nextMode = theme === 'light' ? 'dark' : 'light';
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
    {/* It opens many times a day, so it is there at once, without a fade. */}
    <Dialog aria-label="Search site" size={wide ? 'xl' : 'md'} placement="top" isOpen={open} onOpenChange={onOpenChange} overlayClassName="transition-none! *:transition-none!">
      <Command label="Search site" className="site-spotlight" shouldFilter={false} vimBindings={false} value={highlighted} onValueChange={setChosen}>
        <div className="spotlight-field">
          <CommandInput autoFocus className="spotlight-input" value={query} onValueChange={search} placeholder="Search components and docs" />
          <Button variant="ghost" size="icon-sm" aria-label="Close search" onPress={() => onOpenChange(false)}><Icon as={X} size="sm" /></Button>
        </div>
        <div className="spotlight-body" data-picture={wide && Boolean(entry) || undefined}>
          <CommandList label="Search results" className="site-search-results">
            <CommandEmpty>
              <div className="spotlight-empty">
                <p>Nothing found for “{query.trim()}”</p>
                <p>Try a shorter word, or what it does: “date”, “upload”, “chart”.</p>
                <Button variant="outline" size="sm" onPress={() => {onOpenChange(false); router.push('/components');}}>Browse all components</Button>
              </div>
            </CommandEmpty>
            {groups.map(group => <CommandGroup key={group.id} heading={group.heading}>
              {group.entries.map(item => <CommandItem
                key={item.href}
                value={item.href}
                leading={{kind: 'icon', icon: <Icon as={ICONS[item.kind]} size="sm" tone="secondary" />}}
                description={searching && !wide ? <RegistryText links={false}>{item.description}</RegistryText> : undefined}
                trailing={item.category ? <span className="spotlight-kind">{categoryLabel(item.category)}</span> : undefined}
                onSelect={() => go(item)}
              >{item.title}</CommandItem>)}
            </CommandGroup>)}
            {modeMatches && <CommandGroup heading="This site">
              <CommandItem value={MODE_ACTION} leading={{kind: 'icon', icon: <Icon as={nextMode === 'dark' ? Moon : Sun} size="sm" tone="secondary" />}} onSelect={toggleTheme}>{`Switch to ${nextMode} mode`}</CommandItem>
            </CommandGroup>}
          </CommandList>
          {wide && entry && <SearchPreview entry={entry} />}
        </div>
        <div className="spotlight-hints">
          <span><Kbd>↑</Kbd><Kbd>↓</Kbd> to move</span>
          <span><Kbd>↵</Kbd> to open</span>
          <span><Kbd>Esc</Kbd> to close</span>
          {!searching && recents.length > 0 && <Button variant="ghost" size="xs" onPress={() => {clearRecents(); setRecents([]); setChosen('');}}>Clear recent</Button>}
        </div>
      </Command>
    </Dialog>
  </>;
}
