'use client';

import {useState, useSyncExternalStore} from 'react';
import {
  Avatar, Badge, Button, DataTable, Icon, Page, PageBar, PageContent, PageHeader, PageProvider, PageSummary,
  SearchField, Select, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader,
  SheetTitle, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider,
  SidebarToggle, SidebarTrigger, StatCard, TextField, createDataTableColumnHelper,
} from '@revido/kit';
import {LayoutDashboard, ListTodo} from 'lucide-react';
import {RevidoMark} from '../brand/revido-mark';

const statuses = {
  'todo': {label: 'To do', tone: 'neutral'},
  'in-progress': {label: 'In progress', tone: 'info'},
  'blocked': {label: 'Blocked', tone: 'warning'},
  'done': {label: 'Done', tone: 'success'},
} as const;

type Status = keyof typeof statuses;
type Task = {id: string; name: string; status: Status; due: string; owner: string; note: string};
type View = 'overview' | 'tasks';

const initialTasks: Task[] = [
  {id: 'web-21', name: 'Approve navigation and page structure', status: 'done', due: 'Nov 18', owner: 'Alex Lee', note: 'Use the approved sitemap for the new homepage and service pages.'},
  {id: 'web-22', name: 'Build the homepage sections', status: 'in-progress', due: 'Nov 23', owner: 'Morgan Kim', note: 'Assemble the hero, selected work, and contact sections with the approved copy.'},
  {id: 'web-23', name: 'Send photography selects to the client', status: 'blocked', due: 'Nov 24', owner: 'Sam Reed', note: 'Waiting on the usage rights confirmation before sharing the shortlist.'},
  {id: 'web-24', name: 'Review keyboard and screen reader flows', status: 'in-progress', due: 'Nov 25', owner: 'Avery Chen', note: 'Run through the main navigation, contact form, and project pages.'},
  {id: 'web-25', name: 'Map redirects from the old site', status: 'todo', due: 'Nov 26', owner: 'Alex Lee', note: 'Prioritize landing pages with existing inbound links.'},
  {id: 'web-26', name: 'Confirm the launch checklist', status: 'todo', due: 'Nov 27', owner: 'Morgan Kim', note: 'Review the publishing window and assign owners for launch-day checks.'},
];

const helper = createDataTableColumnHelper<Task>();
const columns = helper.columns([
  helper.accessor('name', {header: 'Task', enableSorting: true}),
  helper.accessor('status', {
    header: 'Status',
    cell: ({getValue}) => <Badge tone={statuses[getValue()].tone}>{statuses[getValue()].label}</Badge>,
  }),
  helper.accessor('due', {header: 'Due', cell: ({getValue}) => <span className="whitespace-nowrap">{getValue()}</span>}),
  helper.accessor('owner', {
    header: 'Owner',
    cell: ({getValue}) => <span className="flex items-center gap-2"><Avatar name={getValue()} size="sm" /><span>{getValue()}</span></span>,
  }),
]);

const compactColumns = columns.slice(0, 2);
const statusOptions = Object.entries(statuses).map(([id, {label}]) => ({id, label}));
const compactQuery = '(width < 64rem)';

function subscribeToCompactTable(onChange: () => void) {
  const query = matchMedia(compactQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export function ProjectWorkspace() {
  const compactTable = useSyncExternalStore(subscribeToCompactTable, () => matchMedia(compactQuery).matches, () => null);
  const [view, setView] = useState<View>('overview');
  const [tasks, setTasks] = useState(initialTasks);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Task | null>(null);
  const done = tasks.filter(task => task.status === 'done').length;
  const blocked = tasks.filter(task => task.status === 'blocked').length;
  const query = search.trim().toLowerCase();
  const visibleTasks = view === 'tasks' && query
    ? tasks.filter(task => `${task.name} ${task.owner} ${statuses[task.status].label}`.toLowerCase().includes(query))
    : tasks;

  return (
    <section id="curated-example" aria-label="Website refresh project" className="flex min-w-0 rounded-card border border-border-subtle bg-sidebar shadow-card">
      <SidebarProvider>
        <Sidebar aria-label="Project workspace">
          <SidebarHeader>
            <RevidoMark size={18} className="group-data-rail/sidebar:hidden" />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold group-data-rail/sidebar:hidden">Project workspace</span>
            <SidebarToggle />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup label="Views">
              <SidebarItem icon={<Icon as={LayoutDashboard} size="sm" />} isActive={view === 'overview'} onPress={() => setView('overview')}>Overview</SidebarItem>
              <SidebarItem icon={<Icon as={ListTodo} size="sm" />} isActive={view === 'tasks'} onPress={() => setView('tasks')}>Tasks</SidebarItem>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col md:py-2 md:pe-2">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-card bg-background md:border md:border-border-subtle">
            <PageProvider>
              <PageBar
                headingLevel={3}
                crumbs={[{label: 'Examples', href: '/examples'}, {label: view === 'overview' ? 'Website refresh' : 'Tasks'}]}
                leading={<SidebarTrigger label="Open project navigation" />}
                trailing={<Avatar name="Alex Lee" size="sm" />}
              />
              <PageContent>
                <Page>
                  <PageHeader title={view === 'overview' ? 'Website refresh' : 'Tasks'} count={view === 'tasks' ? tasks.length : undefined} />
                  {view === 'overview' && (
                    <>
                      <p className="text-sm text-foreground-secondary">Launch the studio’s new website, from design handoff to publishing.</p>
                      <PageSummary className="sm:hidden" items={[
                        {value: `${done}/${tasks.length}`, label: 'complete'},
                        {value: blocked, label: 'blocked'},
                        {value: 'Nov 27', label: 'launch'},
                      ]} />
                      <div className="hidden grid-cols-3 gap-3 sm:grid">
                        <StatCard label="Tasks completed" value={`${done} / ${tasks.length}`} />
                        <StatCard label="Blocked tasks" value={blocked} />
                        <StatCard label="Launch date" value="Nov 27" />
                      </div>
                    </>
                  )}
                  <div className="flex min-w-0 flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold">Project tasks</h4>
                      {view === 'tasks' && <SearchField aria-label="Search project tasks" placeholder="Search tasks or owners" value={search} onChange={setSearch} />}
                    </div>
                    <DataTable
                      aria-label="Project tasks"
                      data={visibleTasks}
                      columns={compactTable ? compactColumns : columns}
                      emptyState="No tasks match your search."
                      onRowAction={compactTable === null ? undefined : setEditing}
                      hidePagination
                    />
                  </div>
                </Page>
              </PageContent>
            </PageProvider>
          </div>
        </div>
      </SidebarProvider>
      {editing && (
        <Sheet isOpen onOpenChange={open => {if (!open) setEditing(null);}}>
          {({close}) => (
            <form
              className="contents"
              onSubmit={event => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                setTasks(current => current.map(task => task.id === editing.id
                  ? {...task, name: String(form.get('name')), status: form.get('status') as Status}
                  : task));
                close();
              }}
            >
              <SheetHeader>
                <SheetTitle>Edit task</SheetTitle>
                <SheetDescription>{editing.note}</SheetDescription>
              </SheetHeader>
              <SheetBody>
                <dl className="flex flex-wrap gap-4 text-sm">
                  <div><dt className="text-foreground-secondary">Owner</dt><dd>{editing.owner}</dd></div>
                  <div><dt className="text-foreground-secondary">Due</dt><dd>{editing.due}</dd></div>
                </dl>
                <TextField name="name" label="Task name" defaultValue={editing.name} isRequired autoFocus />
                <Select name="status" label="Status" items={statusOptions} defaultSelectedKey={editing.status} isRequired />
              </SheetBody>
              <SheetFooter>
                <SheetClose />
                <Button type="submit">Save changes</Button>
              </SheetFooter>
            </form>
          )}
        </Sheet>
      )}
    </section>
  );
}
