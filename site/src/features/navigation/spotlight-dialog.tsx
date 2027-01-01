'use client';

import {useMemo, useState, useSyncExternalStore} from 'react';
import {
  Button, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, Dialog, Icon, Kbd,
} from '@revido/kit';
import {Blocks, FileText, LayoutGrid, Moon, PanelsTopLeft, Sun, X, type LucideIcon} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {categoryLabel} from '../catalog/browse';
import {RegistryText} from '../catalog/registry-text';
import type {SearchComponent} from '../catalog/search';
import {componentEntries, searchSite, startGroups, type SearchEntry, type SearchKind} from './search-model';
import {SearchPreview} from './search-preview';
import {clearRecents, loadRecents, rememberRecent} from './search-recents';

const ICONS: Record<SearchKind, LucideIcon> = {component: Blocks, page: PanelsTopLeft, docs: FileText, example: LayoutGrid};
const MODE_ACTION = 'action:mode';
const wideQuery = '(width >= 60rem)';
const subscribeWide = (onChange: () => void) => {
  const query = matchMedia(wideQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

export interface SpotlightDialogProps {open: boolean; setOpen: (open: boolean) => void; theme: 'light' | 'dark'; toggleTheme: () => void}

export function SpotlightDialog({components, open, setOpen, theme, toggleTheme}: SpotlightDialogProps & {components: readonly SearchComponent[]}) {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState('');
  const [recents, setRecents] = useState<string[]>([]);
  // Every time it opens it starts empty, with what was opened last.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    setQuery('');
    setChosen('');
    if (open) setRecents(loadRecents());
  }
  const wide = useSyncExternalStore(subscribeWide, () => matchMedia(wideQuery).matches, () => false);
  const router = useRouter();

  const entries = useMemo(() => componentEntries(components), [components]);
  const searching = Boolean(query.trim());
  const groups = useMemo(() => !open ? [] : searching ? searchSite(query, entries) : startGroups(entries, recents), [open, searching, query, entries, recents]);
  const results = useMemo(() => groups.flatMap(group => group.entries), [groups]);
  const modeMatches = !searching || /^(dark|light|theme|mode|appearance|night)/i.test(query.trim());
  // The first result is highlighted until an arrow key or the pointer chooses another one that is still listed.
  const first = results[0]?.href ?? (modeMatches ? MODE_ACTION : '');
  const highlighted = results.some(entry => entry.href === chosen) || (chosen === MODE_ACTION && modeMatches) ? chosen : first;
  const entry = results.find(item => item.href === highlighted);

  function search(next: string) {
    setQuery(next);
    setChosen('');
  }
  function go({href}: SearchEntry) {
    rememberRecent(href);
    setOpen(false);
    router.push(href);
  }

  const nextMode = theme === 'light' ? 'dark' : 'light';
  // It opens many times a day, so it is there at once, without a fade. The Kit's Dialog has no option for that.
  return <Dialog aria-label="Search site" size={wide ? 'xl' : 'md'} placement="top" isOpen={open} onOpenChange={setOpen} overlayClassName="transition-none! *:transition-none!">
    <Command label="Search site" className="site-spotlight" shouldFilter={false} vimBindings={false} value={highlighted} onValueChange={setChosen}>
      <div className="spotlight-field">
        <CommandInput autoFocus className="spotlight-input" value={query} onValueChange={search} placeholder="Search components and docs" />
        <Button variant="ghost" size="icon-sm" aria-label="Close search" onPress={() => setOpen(false)}><Icon as={X} size="sm" /></Button>
      </div>
      <div className="spotlight-body" data-picture={wide && Boolean(entry) || undefined}>
        <CommandList label="Search results" className="site-search-results">
          <CommandEmpty>
            <div className="spotlight-empty">
              <p>Nothing found for “{query.trim()}”</p>
              <p>Try a shorter word, or what it does: “date”, “upload”, “chart”.</p>
              <Button variant="outline" size="sm" onPress={() => {setOpen(false); router.push('/components');}}>Browse all components</Button>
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
        <p><span><Kbd>↑</Kbd><Kbd>↓</Kbd> to move</span><span><Kbd>↵</Kbd> to open</span><span><Kbd>Esc</Kbd> to close</span></p>
        {!searching && recents.length > 0 && <Button variant="ghost" size="xs" onPress={() => {clearRecents(); setRecents([]); setChosen('');}}>Clear recent</Button>}
      </div>
    </Command>
  </Dialog>;
}
