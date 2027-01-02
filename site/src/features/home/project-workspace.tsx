'use client';

import {useState, useSyncExternalStore} from 'react';
import {
  Avatar, Button, DataTable, Icon, Page, PageBar, PageContent, PageHeader, PageProvider, PageSummary, PersonName,
  SearchField, SectionHeading, Select, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader,
  SheetTitle, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider,
  SidebarToggle, SidebarTrigger, StatCard, Status, TextField, createDataTableColumnHelper, defineStatuses,
} from '@revido/kit';
import {LayoutDashboard, ListTodo} from 'lucide-react';
import {RevidoMark} from '../brand/revido-mark';

const statuses = defineStatuses({
  'todo': {label: 'To do', tone: 'neutral'},
  'in-progress': {label: 'In progress', tone: 'info'},
  'blocked': {label: 'Blocked', tone: 'warning'},
  'done': {label: 'Done', tone: 'success'},
});

type TaskStatus = (typeof statuses.values)[number];
type Task = {id: string; name: string; status: TaskStatus; due: string; owner: string; note: string};
type View = 'overview' | 'tasks';

const initialTasks: Task[] = [
  {id: 'web-21', name: 'Approve navigation and page structure', status: 'done', due: '18 Nov', owner: 'Alex Lee', note: 'Use the approved sitemap for the new homepage and service pages.'},
  {id: 'web-22', name: 'Build the homepage sections', status: 'in-progress', due: '23 Nov', owner: 'Morgan Kim', note: 'Assemble the hero, selected work, and contact sections with the approved copy.'},
  {id: 'web-23', name: 'Send photography selects to the client', status: 'blocked', due: '24 Nov', owner: 'Sam Reed', note: 'Waiting on the usage rights confirmation before sharing the shortlist.'},
  {id: 'web-24', name: 'Review keyboard and screen reader flows', status: 'in-progress', due: '25 Nov', owner: 'Avery Chen', note: 'Run through the main navigation, contact form, and project pages.'},
  {id: 'web-25', name: 'Map redirects from the old site', status: 'todo', due: '26 Nov', owner: 'Alex Lee', note: 'Prioritize landing pages with existing inbound links.'},
  {id: 'web-26', name: 'Confirm the launch checklist', status: 'todo', due: '27 Nov', owner: 'Morgan Kim', note: 'Review the publishing window and assign owners for launch-day checks.'},
];

const helper = createDataTableColumnHelper<Task>();
const columns = helper.columns([
  helper.accessor('name', {header: 'Task', enableSorting: true}),
  helper.accessor('status', {
    header: 'Status',
    cell: ({getValue}) => <Status of={statuses} value={getValue()} />,
  }),
  helper.accessor('due', {header: 'Due', cell: ({getValue}) => <span className="whitespace-nowrap">{getValue()}</span>}),
  helper.accessor('owner', {
    header: 'Owner',
    cell: ({getValue}) => <PersonName name={getValue()} />,
  }),
]);

const compactColumns = columns.slice(0, 2);
const statusOptions = statuses.options();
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
    ? tasks.filter(task => `${task.name} ${task.owner} ${statuses.label(task.status)}`.toLowerCase().includes(query))
    : tasks;

  return (
    <section id="curated-example" aria-label="Website refresh project" className="flex min-w-0 rounded-card border border-border-subtle bg-sidebar shadow-card">
      <SidebarProvider>
        <Sidebar role="region" aria-label="Project workspace">
          <SidebarHeader>
            <RevidoMark size={18} className="group-data-rail/sidebar:hidden" />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold group-data-rail/sidebar:hidden">Project workspace</span>
            <SidebarToggle />
          </SidebarHeader>
          <SidebarContent aria-label="Pages of the project workspace">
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
                        {value: '27 Nov', label: 'launch'},
                      ]} />
                      <div className="hidden grid-cols-3 gap-3 sm:grid">
                        <StatCard label="Tasks completed" value={`${done} / ${tasks.length}`} />
                        <StatCard label="Blocked tasks" value={blocked} />
                        <StatCard label="Launch date" value="27 Nov" />
                      </div>
                    </>
                  )}
                  <div className="flex min-w-0 flex-col gap-3">
                    <SectionHeading title="Project tasks" level={4} actions={view === 'tasks' && <SearchField aria-label="Search project tasks" placeholder="Search tasks or owners" value={search} onChange={setSearch} />} />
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
                  ? {...task, name: String(form.get('name')), status: form.get('status') as TaskStatus}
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
                <TextField name="name" label="Task name" defaultValue={editing.name} isRequired hideRequiredMark autoFocus />
                <Select name="status" label="Status" items={statusOptions} defaultSelectedKey={editing.status} isRequired hideRequiredMark />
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
