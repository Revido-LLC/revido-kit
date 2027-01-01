'use client';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, AppFrame, Avatar, Badge, Button, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, CollapsibleCard, Disclosure, Icon,
  KanbanBoard, KanbanCardTag, KanbanColumn, KitThemeScope, KitViewportScope, ListRow, ListView, PageBar, PageContent, PageProvider, PageHeader, PropertyField, PropertyGrid, PropertyNumber, PropertySelect, PropertyToggle, RecordSection,
  ResizableGroup, ResizableHandle, ResizablePanel, SearchField, SectionHeading, SegmentedControl, Separator, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, StatCard, StatusLabel, TextField, ViewToolbar,
  WorkItemKanbanCard, DisplayOptions,
} from '@revido/kit';
import {CalendarDays, Flower2, Inbox, Plus, Truck, Users} from 'lucide-react';
import {AppLogo} from '../../home/apps/app-logo';
import {APPS} from '../../home/apps/looks';
import {LAYOUTS, STATUSES} from './view-data';
import type {Showcase} from './index';

const nothing = () => {};
const LANES = [
  {name: 'To do', icon: 'todo', cards: [['TRL-48', 'Trail conditions on the map', 'Map', 'Nora Lind', 'Feature'], ['TRL-51', 'Ask before deleting a saved route', 'Routes', 'Ben Achterberg', ''], ['TRL-52', 'Dutch text for the gear list', 'Packing', 'Priya Nair', '']]},
  {name: 'In progress', icon: 'in-progress', cards: [['TRL-39', 'Offline maps for a whole region', 'Map', 'Tomas Reyes', 'Feature'], ['TRL-44', 'Share a route with a link', 'Routes', 'Nora Lind', '']]},
  {name: 'In review', icon: 'in-review', cards: [['TRL-41', 'Elevation chart jumps on phones', 'Routes', 'Ben Achterberg', 'Bug'], ['TRL-36', 'Faster search for huts', 'Map', 'Priya Nair', '']]},
] as const;
const DISPLAY = {layout: 'list', properties: []};
const theme = (id: string) => APPS.find(app => app.id === id)!.theme;

export const showcase: Showcase = {
  'kanban-board': () => <div className="flex h-110 w-full flex-col overflow-hidden rounded-card bg-background p-3 shadow-popover"><KanbanBoard aria-label="Tasks">{LANES.map(lane => <KanbanColumn key={lane.name} name={lane.name} count={lane.cards.length} statusIcon={lane.icon} addAction={{label: `Add to ${lane.name}`, onPress: nothing}}>
    {lane.cards.map(([id, title, project, who, tag]) => <WorkItemKanbanCard key={id} displayId={id} title={title} client={project} tags={tag ? <KanbanCardTag>{tag}</KanbanCardTag> : undefined} assignee={<Avatar size="sm" name={who} />} />)}
  </KanbanColumn>)}</KanbanBoard></div>,
  'app-frame': () => <div className="flex h-full w-full overflow-hidden bg-background"><SidebarProvider><PageProvider><AppFrame contentAs="div" sidebar={<Sidebar aria-label="Petal & Stem"><SidebarHeader><AppLogo icon={Flower2} name="Petal & Stem" /></SidebarHeader><SidebarContent><SidebarGroup label="Shop">
      <SidebarItem icon={<Inbox />} count={4}>Messages</SidebarItem><SidebarItem icon={<Flower2 />} aria-current="true">Orders</SidebarItem><SidebarItem icon={<Truck />}>Deliveries</SidebarItem><SidebarItem icon={<Users />}>Customers</SidebarItem>
    </SidebarGroup></SidebarContent></Sidebar>}>
    <PageBar headingLevel={3} crumbs={[{label: 'Orders'}]} trailing={<Button size="sm"><Icon as={Plus} size="sm" />New order</Button>} />
    <PageContent><div className="flex flex-col gap-4"><div className="grid grid-cols-2 gap-3"><StatCard label="Today" value="26" detail="8 to deliver" /><StatCard label="This week" value="€4,180" detail="+9%" /></div>
      <ListView aria-label="Orders">{['Winter bouquet', 'Wedding table', 'White tulips'].map((title, index) => <ListRow key={title} id={title} title={title} leading={{kind: 'status', category: index ? 'todo' : 'in-progress'}} />)}</ListView></div></PageContent>
  </AppFrame></PageProvider></SidebarProvider></div>,
  'auth-layout': () => <Card padding="md"><div className="flex flex-col gap-4"><AppLogo icon={Flower2} name="Petal & Stem" /><TextField label="Email" defaultValue="mia@petalstem.example" /><TextField label="Password" type="password" defaultValue="secret-flower" /><Button>Sign in</Button></div></Card>,
  card: () => <Card><CardHeader><CardTitle>Ridge loop</CardTitle><CardDescription>14 km, about five hours</CardDescription><CardAction><Badge tone="success">Open</Badge></CardAction></CardHeader><CardContent><div className="flex items-center justify-between gap-3"><span className="text-foreground-secondary">Next hike: 3 Jan 2027</span><Button size="sm">Join</Button></div></CardContent></Card>,
  'collapsible-card': () => <CollapsibleCard title="December" description="4 invoices, €38,400">Three are paid. One waits for Port &amp; Pine Hotel.</CollapsibleCard>,
  accordion: () => <Accordion defaultExpandedKeys={['delivery']}>{[['delivery', 'When do you deliver?', 'Every day before 19:00, also on Sunday.'], ['change', 'Can I change my order?', 'Until noon on the day before.'], ['vase', 'Is a vase included?', 'You can add one.']].map(([id, question, answer]) => <AccordionItem key={id} id={id}><AccordionTrigger>{question}</AccordionTrigger><AccordionContent>{answer}</AccordionContent></AccordionItem>)}</Accordion>,
  'resizable-group': () => <div className="flex h-50 overflow-hidden rounded-card border border-border bg-background-raised"><ResizableGroup>
    <ResizablePanel id="gallery-list" defaultSize="46%"><div className="p-2"><ListView aria-label="Routes">{['Ridge loop', 'Lake path', 'Mill valley', 'Old border'].map(title => <ListRow key={title} id={title} title={title} />)}</ListView></div></ResizablePanel><ResizableHandle />
    <ResizablePanel id="gallery-detail"><div className="flex flex-col gap-2 p-4"><p className="font-semibold">Ridge loop</p><p className="text-foreground-secondary">14 km with 820 m of climbing. Clear up to 900 m.</p></div></ResizablePanel>
  </ResizableGroup></div>,
  page: () => <div className="flex h-50 flex-col overflow-hidden rounded-card border border-border bg-background"><PageProvider><PageBar headingLevel={3} crumbs={[{label: 'Routes', href: '#'}, {label: 'Ridge loop'}]} trailing={<Button size="sm">Share</Button>} /><div className="flex flex-col gap-2 p-5"><p className="font-semibold">About this route</p><p className="text-foreground-secondary">Starts at the old mill and follows the ridge to the lake. Dogs are welcome.</p></div></PageProvider></div>,
  'page-header': () => <PageHeader title="Ridge loop" description="14 km, about five hours"><div className="flex gap-2"><Button variant="outline">Share</Button><Button>Start hike</Button></div></PageHeader>,
  'view-toolbar': () => <ViewToolbar aria-label="Routes" display={<DisplayOptions layouts={LAYOUTS} value={DISPLAY} defaultValue={DISPLAY} onChange={nothing} />}><SearchField aria-label="Search routes" placeholder="Search routes" /><SegmentedControl aria-label="Season" value="winter" onChange={nothing} options={[{value: 'winter', label: 'Winter'}, {value: 'all', label: 'All'}]} /></ViewToolbar>,
  'record-section': () => <RecordSection title="Tasks" count={2} defaultExpanded addAction={{label: 'Add task', onPress: nothing}}><div className="flex flex-col gap-2"><StatusLabel category="done">Draw the route</StatusLabel><StatusLabel category="in-progress">Check the bridge</StatusLabel></div></RecordSection>,
  disclosure: () => <Disclosure title="What to bring" count={4} defaultExpanded>Water, a headlamp, warm gloves and something to eat.</Disclosure>,
  'property-grid': () => <PropertyGrid columns={1}><PropertyField label="Status"><PropertySelect label="Status" options={STATUSES} value="doing" onChange={nothing} /></PropertyField><PropertyField label="Estimate"><PropertyNumber label="Estimate" value={8} onChange={nothing} suffix="pts" /></PropertyField><PropertyField label="Billable"><PropertyToggle label="Billable" isSelected onChange={nothing} /></PropertyField><PropertyField label="Spent"><PropertyNumber label="Spent" value={5} onChange={nothing} suffix="pts" /></PropertyField></PropertyGrid>,
  'kit-theme-scope': () => <div className="flex flex-wrap justify-center gap-3">{(['clinic', 'finance', 'support'] as const).map(id => <KitThemeScope key={id} theme={theme(id)}><div className="flex flex-col items-start gap-3 rounded-card border border-border bg-background-raised p-4"><Badge tone="primary">{APPS.find(app => app.id === id)!.label}</Badge><Button>Save</Button></div></KitThemeScope>)}</div>,
  'kit-viewport-scope': () => <Card><KitViewportScope><PageProvider><PageBar headingLevel={3} crumbs={[{label: 'Routes', href: '#'}, {label: 'Ridge loop'}]} trailing={<Button size="sm">Share</Button>} />
    <PageContent><ListView aria-label="Stages">{['Old mill to the hut', 'Hut to the lake'].map(title => <ListRow key={title} id={title} title={title} leading={{kind: 'status', category: 'done'}} />)}</ListView></PageContent></PageProvider></KitViewportScope></Card>,
  'section-heading': () => <SectionHeading title="Team" count={4} description="People who can open this route." actions={<Button size="sm" variant="outline"><Icon as={Plus} size="sm" />Invite</Button>} />,
  separator: () => <div className="flex w-44 flex-col gap-3 text-foreground-secondary"><span>Winter</span><Separator /><span>Summer</span></div>,
  'responsive-panel': () => <Card padding="md"><div className="flex flex-col gap-2"><p className="font-semibold">Order 48213</p><p className="text-foreground-secondary">White tulips for Hanna Vos</p></div></Card>,
  'kit-provider': () => <div className="flex flex-col items-center gap-3"><div className="flex gap-2"><Badge>English</Badge><Badge>Nederlands</Badge><Badge>Deutsch</Badge></div><div className="flex items-center gap-2"><Button><Icon as={CalendarDays} />Plan</Button><Button variant="outline">Share</Button></div></div>,
  slot: () => <Button asChild size="lg"><span>Your own element</span></Button>,
};
