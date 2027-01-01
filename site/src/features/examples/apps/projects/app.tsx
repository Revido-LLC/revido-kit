'use client';

import {useState} from 'react';
import {
  AppFrame, Button, EmptyState, FilterButton, FilterChips, Icon, ListRow, ListView, Menu, MenuItem, PageBar, PageContent, PageProvider, SearchField, SegmentedControl, Sidebar,
  SidebarAccount, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarTrigger, Skeleton, Toaster, ViewToolbar, toast, type FilterField, type FilterValue,
} from '@revido/kit';
import {Backpack, BookOpen, ChartNoAxesColumn, CircleDot, Columns3, Inbox, LayoutList, Plus, Rocket, Route, SearchX, Target} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {Board, TaskList} from './board';
import {NEWS, PEOPLE, PRIORITIES, PROJECTS, TASKS, type Lane, type Task} from './data';
import {NewTaskDialog} from './new-task-dialog';
import {Overview} from './overview';
import {TaskPanel} from './task-panel';

const TOASTS = {toasterId: 'projects'};
const ICONS = {Map: Route, Routes: Target, Packing: Backpack, Journal: BookOpen};
const VIEWS = [
  {value: 'board', label: 'Board', leading: {kind: 'icon', icon: <Columns3 />}},
  {value: 'list', label: 'List', leading: {kind: 'icon', icon: <LayoutList />}},
] as const;
const FIELDS: FilterField[] = [
  {id: 'who', label: 'Assignee', options: PEOPLE.map(name => ({value: name, label: name, leading: {kind: 'avatar', name}}))},
  {id: 'priority', label: 'Priority', options: PRIORITIES.map(({id, label}) => ({value: id, label, leading: {kind: 'priority', level: id}}))},
];
const matches = (filter: FilterValue[string] | undefined, value: string) => !filter?.values.length || filter.values.includes(value) !== (filter.operator === 'is-not');

export function ProjectsApp({status = 'ready', onRetry}: AppProps) {
  const [tasks, setTasks] = useState(TASKS);
  const [news, setNews] = useState(NEWS);
  const [place, setPlace] = useState('All work');
  const [view, setView] = useState<'board' | 'list'>('board');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<FilterValue>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState<Lane | null>(null);
  const own = status === 'empty' ? [] : tasks;
  const open = own.find(task => task.id === openId);
  const inPlace = own.filter(task => place === 'All work' || task.project === place);
  const shown = inPlace.filter(task => `${task.id} ${task.title}`.toLowerCase().includes(query.trim().toLowerCase()) && matches(filters.who, task.who) && matches(filters.priority, task.priority));
  const change = (id: string, values: Partial<Task>) => setTasks(all => all.map(task => task.id === id ? {...task, ...values} : task));
  const go = (next: string) => {setPlace(next); setOpenId(null);};

  function create(values: Pick<Task, 'title' | 'lane' | 'project' | 'who'>) {
    const id = `TRL-${Math.max(...tasks.map(task => Number(task.id.slice(4)))) + 1}`;
    setTasks(all => [{id, points: 1, priority: 'none', text: '', steps: [], comments: [], ...values}, ...all]);
    setAdding(null);
    toast.success(`${id} created`, TOASTS);
  }
  function remove(task: Task) {
    const before = tasks;
    setTasks(all => all.filter(({id}) => id !== task.id));
    setOpenId(null);
    toast(`${task.id} deleted`, {...TOASTS, action: {label: 'Undo', onClick: () => setTasks(before)}});
  }

  return <Screen><SidebarProvider><PageProvider>
    <AppFrame contentAs="div" sidebar={<Sidebar aria-label="Trailhead">
      <SidebarHeader><AppLogo icon={Rocket} name="Trailhead" /></SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarItem icon={<Inbox />} isActive={place === 'Inbox'} onPress={() => go('Inbox')} count={news.length || undefined}>Inbox</SidebarItem>
          <SidebarItem icon={<ChartNoAxesColumn />} isActive={place === 'Overview'} onPress={() => go('Overview')}>Overview</SidebarItem>
          <SidebarItem icon={<CircleDot />} isActive={place === 'All work'} onPress={() => go('All work')} count={own.length} countTone="quiet">All work</SidebarItem>
        </SidebarGroup>
        <SidebarGroup label="Projects">
          {PROJECTS.map(name => {
            const Glyph = ICONS[name];
            return <SidebarItem key={name} icon={<Glyph />} isActive={place === name} onPress={() => go(name)} count={own.filter(task => task.project === name).length} countTone="quiet">{name}</SidebarItem>;
          })}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter><SidebarAccount name="Nora Lind" description="Trailhead" aria-label="Account menu for Nora Lind" menu={<Menu><MenuItem id="settings">Settings</MenuItem><MenuItem id="out">Log out</MenuItem></Menu>} /></SidebarFooter>
    </Sidebar>}>
      <PageBar crumbs={[{label: place}]} leading={<SidebarTrigger />} trailing={place === 'Inbox'
        ? <Button size="sm" variant="outline" disabled={news.length === 0} onPress={() => setNews([])}>Mark all as read</Button>
        : <Button size="sm" onPress={() => setAdding('todo')}><Icon as={Plus} size="sm" />New task</Button>} />
      <PageContent>
        {status === 'error' ? <LoadError what="Your tasks" onRetry={onRetry} />
          : status === 'loading' ? <div role="status" aria-label="Loading tasks" className="grid grid-cols-1 gap-4 md:grid-cols-3">{[3, 2, 2].map((rows, lane) => <div key={lane} className="flex flex-col gap-3"><Skeleton className="h-(--size-step-8) w-full" />{Array.from({length: rows}, (_, index) => <Skeleton key={index} className="h-(--size-step-28) w-full" />)}</div>)}</div>
            : place === 'Inbox' ? news.length === 0 ? <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={Inbox} title="You have read everything" description="New questions and reviews appear here." /></div>
              : <ListView aria-label="Inbox" selectionMode="none" onAction={key => {const item = news.find(({id}) => id === key); if (item) {setOpenId(item.task); setNews(all => all.filter(({id}) => id !== key));}}}>
                {news.map(item => <ListRow key={item.id} id={item.id} textValue={`${item.who} ${item.text}`} leading={{kind: 'avatar', name: item.who}} title={`${item.who} ${item.text}`} subtitle={`${item.task} · ${item.when}`} />)}
              </ListView>
              : inPlace.length === 0 && place !== 'Overview' ? <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={Rocket} title="Plan your first task" description="Tasks show who does what, and how far it is." actionLabel="New task" onAction={() => setAdding('todo')} /></div>
                : place === 'Overview' ? <Overview tasks={own} onOpen={setOpenId} />
                  : <div className="flex min-h-0 flex-1 flex-col gap-4">
                    <ViewToolbar aria-label="Tasks" filters={<FilterChips fields={FIELDS} value={filters} onChange={setFilters} />} actions={<SegmentedControl aria-label="View" size="sm" value={view} onChange={setView} options={VIEWS} />}>
                      <SearchField size="sm" aria-label="Search tasks" placeholder="Search tasks" value={query} onChange={setQuery} />
                      <FilterButton fields={FIELDS} value={filters} onChange={setFilters} />
                    </ViewToolbar>
                    {shown.length === 0 ? <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={SearchX} title="No task fits" description="Use fewer words or filters." actionLabel="Show all tasks" actionVariant="outline" onAction={() => {setQuery(''); setFilters({});}} /></div>
                      : view === 'board' ? <Board tasks={shown} openId={openId} onOpen={setOpenId} onMove={(id, lane) => change(id, {lane})} onAdd={setAdding} /> : <TaskList tasks={shown} onOpen={setOpenId} />}
                  </div>}
      </PageContent>
    </AppFrame>
    {open && <TaskPanel key={open.id} task={open} onChange={values => change(open.id, values)} onDelete={() => remove(open)} onClose={() => setOpenId(null)} />}
    {adding && <NewTaskDialog lane={adding} project={PROJECTS.find(name => name === place) ?? PROJECTS[0]} onCreate={create} onClose={() => setAdding(null)} />}
    <Toaster id={TOASTS.toasterId} />
  </PageProvider></SidebarProvider></Screen>;
}
