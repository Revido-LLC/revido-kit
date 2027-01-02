'use client';

import {useState, type CSSProperties} from 'react';
import {
  AppFrame, Avatar, KanbanBoard, KanbanCardMenuButton, KanbanCardTag, KanbanColumn, Menu, MenuItem, MenuTrigger, PageBar, PageContent,
  PageProvider, SearchField, SegmentedControl, Sidebar, SidebarAccount, SidebarContent, SidebarFooter, SidebarGroup,
  SidebarHeader, SidebarItem, SidebarProvider, SidebarTrigger, WorkItemKanbanCard, Button, Icon, ListRow, ListView, Status, defineStatuses,
} from '@revido/kit';
import {BookOpen, CircleDot, Columns3, Inbox, LayoutList, Plus, Rocket, Route, Target} from 'lucide-react';
import {AppLogo} from './app-logo';

/** On the smallest phones a lane is narrower than usual, so the right side of its cards is in view, and a bit of the next lane. */
const LANE_WIDTH = {'--kanban-column-width': 'min(20rem, calc(100% - 1.5rem))'} as CSSProperties;
const LANES = [
  {id: 'todo', name: 'To do', icon: 'todo'},
  {id: 'doing', name: 'In progress', icon: 'in-progress'},
  {id: 'review', name: 'In review', icon: 'in-review'},
  {id: 'done', name: 'Done', icon: 'done'},
] as const;
type Lane = typeof LANES[number]['id'];
const PRIORITY = defineStatuses({Urgent: {label: 'Urgent', tone: 'danger'}, High: {label: 'High', tone: 'warning'}});
const VIEWS = [
  {value: 'board', label: 'Board', leading: {kind: 'icon', icon: <Columns3 />}},
  {value: 'list', label: 'List', leading: {kind: 'icon', icon: <LayoutList />}},
] as const;
interface Task {id: string; title: string; lane: Lane; project: string; who: string; points: number; priority?: 'High' | 'Urgent'; tag?: string}

const START: Task[] = [
  {id: 'TRL-48', title: 'Trail conditions on the map', lane: 'todo', project: 'Map', who: 'Nora Lind', points: 5, tag: 'Feature'},
  {id: 'TRL-51', title: 'Ask before deleting a saved route', lane: 'todo', project: 'Routes', who: 'Ben Achterberg', points: 2},
  {id: 'TRL-52', title: 'Dutch translation for the gear list', lane: 'todo', project: 'Packing', who: 'Priya Nair', points: 3},
  {id: 'TRL-39', title: 'Offline maps for a whole region', lane: 'doing', project: 'Map', who: 'Tomas Reyes', points: 8, priority: 'Urgent', tag: 'Feature'},
  {id: 'TRL-44', title: 'Share a route with a link', lane: 'doing', project: 'Routes', who: 'Nora Lind', points: 3},
  {id: 'TRL-41', title: 'Elevation chart jumps on small phones', lane: 'review', project: 'Routes', who: 'Ben Achterberg', points: 2, priority: 'High', tag: 'Bug'},
  {id: 'TRL-36', title: 'Faster search for huts and campsites', lane: 'review', project: 'Map', who: 'Priya Nair', points: 5},
  {id: 'TRL-30', title: 'Sign in with a passkey', lane: 'done', project: 'Account', who: 'Tomas Reyes', points: 5},
  {id: 'TRL-28', title: 'Photo upload from the trail', lane: 'done', project: 'Journal', who: 'Nora Lind', points: 3},
];

const PROJECTS = [{name: 'All work', icon: CircleDot}, {name: 'Map', icon: Route}, {name: 'Routes', icon: Target}, {name: 'Journal', icon: BookOpen}] as const;

export function ProjectsApp() {
  const [tasks, setTasks] = useState(START);
  const [project, setProject] = useState<string>('All work');
  const [view, setView] = useState<'board' | 'list'>('board');
  const [query, setQuery] = useState('');
  const shown = tasks.filter(task => (project === 'All work' || task.project === project) && task.title.toLowerCase().includes(query.trim().toLowerCase()));
  const move = (id: string, lane: Lane) => setTasks(all => all.map(task => task.id === id ? {...task, lane} : task));
  const add = (lane: Lane) => setTasks(all => [{id: `TRL-${53 + all.length - START.length}`, title: 'New task', lane, project: project === 'All work' ? 'Map' : project, who: 'Nora Lind', points: 1}, ...all]);

  return <SidebarProvider>
    <PageProvider>
      <AppFrame
        contentAs="div"
        sidebar={<Sidebar role="region" aria-label="Trailhead">
          <SidebarHeader><AppLogo icon={Rocket} name="Trailhead" /></SidebarHeader>
          <SidebarContent aria-label="Pages of Trailhead">
            <SidebarGroup>
              <SidebarItem icon={<Inbox />} count={3}>Inbox</SidebarItem>
            </SidebarGroup>
            <SidebarGroup label="Projects">
              {PROJECTS.map(({name, icon: Glyph}) => <SidebarItem key={name} icon={<Glyph />} aria-current={project === name ? 'true' : undefined} onPress={() => setProject(name)}
                count={name === 'All work' ? tasks.length : tasks.filter(task => task.project === name).length} countTone="quiet">{name}</SidebarItem>)}
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarAccount name="Nora Lind" description="Trailhead" aria-label="Account menu for Nora Lind" menu={<Menu><MenuItem id="settings">Settings</MenuItem><MenuItem id="out">Log out</MenuItem></Menu>} />
          </SidebarFooter>
        </Sidebar>}
      >
        <PageBar headingLevel={2} crumbs={[{label: project}]} leading={<SidebarTrigger label="Open the menu of Trailhead" />} trailing={<Button size="sm" onPress={() => add('todo')}><Icon as={Plus} size="sm" />New task</Button>} />
        <PageContent>
          <div className="flex min-h-0 flex-1 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SearchField className="w-(--size-step-60) max-w-full" aria-label="Search tasks" placeholder="Search tasks" value={query} onChange={setQuery} />
              <SegmentedControl aria-label="View" value={view} onChange={setView} options={VIEWS} />
            </div>
            {view === 'board' ? <KanbanBoard aria-label="Tasks by status" style={LANE_WIDTH}>
              {LANES.map(lane => {
                const inLane = shown.filter(task => task.lane === lane.id);
                return <KanbanColumn key={lane.id} name={lane.name} count={inLane.length} statusIcon={lane.icon} addAction={{label: `Add to ${lane.name}`, onPress: () => add(lane.id)}}>
                  {inLane.map(task => <WorkItemKanbanCard
                    key={task.id}
                    displayId={task.id}
                    title={task.title}
                    client={task.project}
                    points={`${task.points} pts`}
                    priority={task.priority ? <Status size="sm" of={PRIORITY} value={task.priority} /> : undefined}
                    tags={task.tag ? <KanbanCardTag>{task.tag}</KanbanCardTag> : undefined}
                    assignee={<Avatar size="sm" name={task.who} />}
                    menu={<MenuTrigger>
                      <KanbanCardMenuButton label={`Move ${task.title}`} />
                      <Menu aria-label="Move to" onAction={key => move(task.id, key as Lane)}>{LANES.filter(({id}) => id !== task.lane).map(({id, name}) => <MenuItem key={id} id={id}>Move to {name}</MenuItem>)}</Menu>
                    </MenuTrigger>}
                  />)}
                </KanbanColumn>;
              })}
            </KanbanBoard> : <ListView aria-label="Tasks">
              {shown.map(task => <ListRow key={task.id} id={task.id} textValue={task.title} leading={{kind: 'status', category: LANES.find(({id}) => id === task.lane)!.icon}} title={task.title} trailing={<Avatar size="sm" name={task.who} />} />)}
            </ListView>}
          </div>
        </PageContent>
      </AppFrame>
    </PageProvider>
  </SidebarProvider>;
}
