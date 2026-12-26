'use client';

import {useMemo, useState} from 'react';
import {Button, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, Icon, Switch} from '@revido/kit';
import {Check, ChevronDown} from 'lucide-react';
import {DEFAULT_SHOW} from './model';
import type {PlaygroundEntry} from './entries';

const EVERYDAY = DEFAULT_SHOW.slice(2);

/** What is on the stage: a whole screen, the parts of an ordinary app together, or any component. */
export function ScreenPicker({entries, show, examples, onShow, onExamples}: {entries: readonly PlaygroundEntry[]; show: readonly string[]; examples: boolean; onShow: (show: readonly string[]) => void; onExamples: (examples: boolean) => void}) {
  const [open, setOpen] = useState(false);
  const names = useMemo(() => new Map(entries.map(entry => [entry.slug, entry.name])), [entries]);
  const everyday = show.join() === EVERYDAY.join();
  const label = everyday ? 'Everyday parts' : show.length === 0 ? 'Choose a screen' : show.length === 1 ? names.get(show[0]!) ?? show[0]! : `${names.get(show[0]!) ?? show[0]!} and ${show.length - 1} more`;
  const item = (slug: string, name: string, chosen: boolean, pick: () => void) => <CommandItem key={slug} value={`${name} ${slug}`} onSelect={pick} trailing={chosen ? <Icon as={Check} size="sm" /> : undefined}>{name}</CommandItem>;
  const one = ({slug, name}: PlaygroundEntry) => item(slug, name, show.length === 1 && show[0] === slug, () => onShow([slug]));
  const component = !everyday && show.length > 0 && show.every(slug => !entries.find(entry => entry.slug === slug)?.isScreen);
  return <>
    <Button variant="ghost" aria-haspopup="dialog" aria-label={`On the stage: ${label}`} onPress={() => setOpen(true)}><span className="max-w-40 truncate">{label}</span><Icon as={ChevronDown} size="sm" /></Button>
    {component && <Switch isSelected={examples} onChange={onExamples}>All examples</Switch>}
    <CommandDialog isOpen={open} onOpenChange={setOpen} label="Choose what to see">
      <CommandInput placeholder="Search screens and components" />
      <CommandList>
        <CommandEmpty>Nothing found.</CommandEmpty>
        <CommandGroup heading="Screens">
          {entries.filter(entry => entry.isScreen).map(one)}
          {item('everyday', 'Everyday parts', everyday, () => onShow(EVERYDAY))}
        </CommandGroup>
        <CommandGroup heading="Components">{entries.filter(entry => !entry.isScreen).map(one)}</CommandGroup>
      </CommandList>
    </CommandDialog>
  </>;
}
