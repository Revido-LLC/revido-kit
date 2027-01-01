'use client';

import {useEffect, useState} from 'react';
import {
  Avatar, Badge, Button, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, Card, KanbanCardMenuButton, KanbanColumn, Menu, MenuItem, MenuTrigger,
  WorkItemKanbanCard,
} from '@revido/kit';
import {Map, Mountain, Plus, Route, Share2, UserPlus} from 'lucide-react';

const TASKS = [
  {id: 'TRL-61', title: 'Show the last bus home', project: 'Routes', who: 'Tomas Reyes', points: 8, priority: 'Urgent', tone: 'danger'},
  {id: 'TRL-63', title: 'Compass turns the wrong way', project: 'Map', who: 'Ben Achterberg', points: 2, priority: 'High', tone: 'warning'},
  {id: 'TRL-64', title: 'Rate a campsite', project: 'Journal', who: 'Nora Lind', points: 3, priority: 'Low', tone: 'neutral'},
] as const;
const MORE = ['Show huts along the route', 'Warn when rain is coming', 'Print a map for the trip'];

export function Tasks() {
  const [lanes, setLanes] = useState<Record<string, 'doing' | 'done'>>({});
  const [added, setAdded] = useState(0);
  const tasks = [...MORE.slice(0, added).map((title, index) => ({id: `TRL-${65 + index}`, title, project: 'Map', who: 'Priya Nair', points: 3, priority: 'Low', tone: 'neutral' as const})).reverse(), ...TASKS];
  const doing = tasks.filter(({id}) => lanes[id] !== 'done');
  const done = tasks.length - doing.length;
  return <KanbanColumn className="w-full" name="In progress" aria-label="In progress, all projects" statusIcon="in-progress" count={doing.length} addAction={{label: 'Add a task', onPress: () => setAdded(count => Math.min(count + 1, MORE.length))}}>
    <div className="flex flex-col gap-2">
      {doing.map(task => <WorkItemKanbanCard key={task.id} displayId={task.id} title={task.title} client={task.project} points={`${task.points} pts`}
        priority={<Badge size="sm" tone={task.tone}>{task.priority}</Badge>} assignee={<Avatar size="sm" name={task.who} />}
        menu={<MenuTrigger><KanbanCardMenuButton label={`Move ${task.title}`} /><Menu aria-label="Move to" onAction={() => setLanes(all => ({...all, [task.id]: 'done'}))}><MenuItem id="done">Move to done</MenuItem></Menu></MenuTrigger>} />)}
      {done > 0 && <div className="flex items-center justify-between gap-2 px-2"><p role="status" className="text-body text-foreground-secondary">{done === 1 ? '1 task is done' : `${done} tasks are done`}</p><Button variant="ghost" size="sm" onPress={() => setLanes({})}>Bring back</Button></div>}
    </div>
  </KanbanColumn>;
}

const GROUPS = [
  {heading: 'Create', items: [{label: 'New route', icon: Plus, keys: 'N R'}, {label: 'Invite a person', icon: UserPlus, keys: 'I P'}]},
  {heading: 'Go to', items: [{label: 'Map', icon: Map, keys: 'G M'}, {label: 'Routes', icon: Route, keys: 'G R'}, {label: 'Huts and campsites', icon: Mountain, keys: 'G H'}, {label: 'Shared with me', icon: Share2, keys: 'G S'}]},
] as const;

export function Commands() {
  const [last, setLast] = useState<string | null>(null);
  // Before it runs, the list cannot tell that it has results, and would say that it has none.
  const [isLive, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  return <Card className="overflow-hidden">
    <h3 className="sr-only">Find anything in Trailhead</h3>
    <Command label="Commands" className="flex-1">
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        {isLive && <CommandEmpty>Nothing found.</CommandEmpty>}
        {GROUPS.map(({heading, items}) => <CommandGroup key={heading} heading={heading}>
          {items.map(({label, icon: Glyph, keys}) => <CommandItem key={label} leading={{kind: 'icon', icon: <Glyph />}} shortcut={keys} onSelect={() => setLast(label)}>{label}</CommandItem>)}
        </CommandGroup>)}
      </CommandList>
    </Command>
    <p role="status" className="border-t border-border-subtle px-4 py-3 text-xs text-foreground-secondary">{last ? `You chose “${last}”.` : 'Choose with the arrow keys, then press Enter.'}</p>
  </Card>;
}
