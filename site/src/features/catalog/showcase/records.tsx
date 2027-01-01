'use client';
import {
  Amount, Avatar, AvatarGroup, Badge, Button, Card, Chip, CountChip, CountryFlag, DataGrid, DataTable, DateText, DescriptionList, Icon, IconTile, InlineStatus, KbdGroup, ListRow,
  ListView, PersonName, ProgressPill, ProjectCard, PropertyValue, Prose, RecordPreview, RecordRow, ReviewRow, Status, StatusLabel, Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
  Timeline, WorkItemList, WorkItemRow, createDataTableColumnHelper, defineStatuses, type DataGridColumn, type RecordSummary,
} from '@revido/kit';
import {Check, Clock, Flower2, Inbox, Rocket, Sparkles, TriangleAlert} from 'lucide-react';
import {DrawnMap, Pin} from './drawn-map';
import {Layer, LayerRow, LayerRows} from './parts';
import type {Showcase} from './index';

const nothing = () => {};
const euro = {style: 'currency', currency: 'EUR'} as const;
const INVOICE = defineStatuses({draft: {label: 'Draft'}, sent: {label: 'Sent', tone: 'info'}, paid: {label: 'Paid', tone: 'success'}, late: {label: 'Late', tone: 'danger'}});

interface Invoice {id: string; number: string; client: string; owner: string; due: string; status: 'draft' | 'sent' | 'paid' | 'late'; total: number}
const INVOICES: Invoice[] = [
  {id: '1', number: '2026-118', client: 'Kestrel Coffee', owner: 'Nora Lind', due: '2026-12-30', status: 'sent', total: 18900},
  {id: '2', number: '2026-117', client: 'Port & Pine Hotel', owner: 'Ben Achterberg', due: '2026-12-23', status: 'late', total: 7320.5},
  {id: '3', number: '2026-116', client: 'Nine Oaks Steel', owner: 'Priya Nair', due: '2026-12-21', status: 'paid', total: 26480},
  {id: '4', number: '2026-115', client: 'Fern Hill Energy', owner: 'Nora Lind', due: '2026-12-18', status: 'paid', total: 2148.6},
  {id: '5', number: '2026-114', client: 'Willow Clinic', owner: 'Tomas Reyes', due: '2026-12-15', status: 'paid', total: 11250},
  {id: '6', number: '2026-113', client: 'Petal & Stem', owner: 'Priya Nair', due: '2026-12-12', status: 'draft', total: 960},
  {id: '7', number: '2026-112', client: 'Harbor Studio', owner: 'Ben Achterberg', due: '2026-12-09', status: 'paid', total: 5400},
];
const column = createDataTableColumnHelper<Invoice>();
const COLUMNS = column.columns([
  column.accessor('number', {header: 'Invoice', enableSorting: true}),
  column.accessor('client', {header: 'Client', enableSorting: true}),
  column.accessor('owner', {header: 'Owner', cell: ({getValue}) => <PersonName name={getValue()} />}),
  column.accessor('due', {header: 'Due', cell: ({getValue}) => <DateText value={getValue()} format="date" />}),
  column.accessor('status', {header: 'Status', cell: ({getValue}) => <Status of={INVOICE} value={getValue()} />}),
  column.accessor('total', {header: 'Total', enableSorting: true, cell: ({getValue}) => <Amount value={getValue()} format={euro} />}),
]);

interface Stock {id: string; name: string; price: number; stock: number; isActive: boolean}
const STOCK: Stock[] = [
  {id: '1', name: 'White tulips', price: 12.5, stock: 48, isActive: true},
  {id: '2', name: 'Winter roses', price: 24, stock: 16, isActive: true},
  {id: '3', name: 'Dried lavender', price: 9.75, stock: 62, isActive: true},
  {id: '4', name: 'Olive branch', price: 7, stock: 0, isActive: false},
  {id: '5', name: 'Amaryllis', price: 14.5, stock: 23, isActive: true},
];
const STOCK_COLUMNS: DataGridColumn<Stock>[] = [
  {id: 'name', header: 'Product', kind: 'text', getValue: row => row.name},
  {id: 'price', header: 'Price', kind: 'currency', currency: 'EUR', getValue: row => row.price},
  {id: 'stock', header: 'In stock', kind: 'number', getValue: row => row.stock},
  {id: 'active', header: 'For sale', kind: 'checkbox', getValue: row => row.isActive},
];

const RECORDS: RecordSummary[] = [
  {type: 'project', id: '1', title: 'Winter routes', leading: {kind: 'icon', icon: 'project'}, status: {label: 'Active', category: 'active'}, context: 'Trailhead', metric: {label: 'Done', value: '64%'}, fields: []},
  {type: 'task', id: '2', title: 'Check the bridge', identifier: 'TRL-62', leading: {kind: 'status', category: 'in-progress'}, status: {label: 'In progress', category: 'in-progress'}, context: 'Nora Lind', fields: []},
  {type: 'deal', id: '3', title: 'Port & Pine Hotel', leading: {kind: 'icon', icon: 'deal'}, status: {label: 'Won', category: 'won'}, context: 'Ben Achterberg', metric: {label: 'Value', value: '€12,000'}, fields: []},
];

export const showcase: Showcase = {
  'data-table': () => <DataTable aria-label="Invoices" data={INVOICES} columns={COLUMNS} selectable columnAlign={{total: 'end'}} />,
  badge: () => <div className="flex max-w-60 flex-wrap justify-center gap-2">
    <Badge tone="success">Paid</Badge><Badge tone="warning">Due soon</Badge><Badge tone="danger">Late</Badge><Badge tone="info">Sent</Badge>
    <Badge variant="dot" tone="category-1">Design</Badge><Badge variant="dot" tone="category-4">Sales</Badge>
  </div>,
  avatar: () => <div className="flex flex-col items-center gap-4">
    <div className="flex items-center gap-3"><Avatar size="xl" name="Nora Lind" /><Avatar size="xl" name="Tomas Reyes" /><Avatar size="xl" name="Petal Stem" shape="company" /></div>
    <AvatarGroup max={3}>{['Ben Achterberg', 'Priya Nair', 'Ana Costa', 'Leo Brandt', 'Mia Ferro'].map(name => <Avatar key={name} name={name} />)}</AvatarGroup>
  </div>,
  'person-name': () => <div className="flex flex-col gap-3"><PersonName name="Nora Lind" description="Trail designer" size="lg" /><PersonName name="Willow Clinic" shape="company" /><PersonName name={null} /></div>,
  chip: () => <div className="flex flex-wrap justify-center gap-2">{['Nora Lind', 'Ben Achterberg', 'Priya Nair'].map(name => <Chip key={name} leading={<Avatar size="xs" name={name} />} onRemove={nothing}>{name}</Chip>)}</div>,
  'list-view': () => <Card><ListView aria-label="Tasks" divided>
    {([['TRL-39', 'Offline maps for a whole region', 'in-progress', 'Tomas Reyes'], ['TRL-41', 'Elevation chart jumps on small phones', 'in-review', 'Ben Achterberg'], ['TRL-48', 'Trail conditions on the map', 'todo', 'Nora Lind'], ['TRL-36', 'Faster search for huts and campsites', 'in-review', 'Priya Nair'], ['TRL-30', 'Sign in with a passkey', 'done', 'Tomas Reyes']] as const).map(([id, title, category, owner]) =>
      <ListRow key={id} id={id} textValue={title} title={title} leading={{kind: 'status', category}} trailing={<span className="flex items-center gap-3 text-xs text-foreground-tertiary">{id}<Avatar size="sm" name={owner} /></span>} />)}
  </ListView></Card>,
  timeline: () => <Timeline now={new Date('2026-12-30T12:00:00')} items={[
    {id: '1', actor: 'Petal & Stem', action: 'paid the invoice', createdAt: '2026-12-30T11:20:00', leading: {kind: 'status', category: 'done'}},
    {id: '2', actor: 'Nora Lind', action: 'sent a reminder', createdAt: '2026-12-30T09:05:00', leading: {kind: 'avatar', name: 'Nora Lind'}},
    {id: '3', actor: 'Ben Achterberg', action: 'changed the due date', createdAt: '2026-12-29T15:40:00', leading: {kind: 'avatar', name: 'Ben Achterberg'}},
    {id: '4', actor: 'Priya Nair', action: 'made the invoice', createdAt: '2026-12-22T10:00:00', leading: {kind: 'avatar', name: 'Priya Nair'}},
  ]} />,
  'data-grid': () => <DataGrid aria-label="Products" data={STOCK} columns={STOCK_COLUMNS} height={300} onCellCommit={async () => {}} className="w-full" />,
  'description-list': () => <Card padding="md"><DescriptionList columns={2} items={[
    {term: 'Client', details: 'Port & Pine Hotel'}, {term: 'Status', details: <Badge tone="success">Active</Badge>},
    {term: 'Owner', details: <PersonName name="Ben Achterberg" />}, {term: 'Since', details: '12 Mar 2024'},
    {term: 'Open invoices', details: '2'}, {term: 'Total', details: <Amount value={48250} format={euro} />},
  ]} /></Card>,
  status: () => <div className="flex flex-wrap justify-center gap-2">{(['draft', 'sent', 'paid', 'late'] as const).map(value => <Status key={value} of={INVOICE} value={value} />)}</div>,
  'status-icon': () => <div className="flex flex-col gap-2.5"><StatusLabel category="todo">To do</StatusLabel><StatusLabel category="in-progress">In progress</StatusLabel><StatusLabel category="in-review">In review</StatusLabel><StatusLabel category="done">Done</StatusLabel></div>,
  amount: () => <div className="flex flex-col items-end gap-1.5 text-xl font-semibold"><Amount value={18900} format={euro} /><Amount value={-2148.6} format={euro} signDisplay="exceptZero" tone="sign" /><Amount value={7320.5} format={euro} signDisplay="exceptZero" tone="sign" /></div>,
  'count-chip': () => <div className="flex items-center gap-3"><CountChip count={12} /><CountChip count={3} tone="attention" /><CountChip count={120} tone="attention" /></div>,
  'map-split': () => <div className="flex h-full w-full overflow-hidden">
    <div className="flex w-2/5 min-w-44 flex-col border-e border-border bg-background-raised p-2"><ListView aria-label="Stops">
      {['Harbor Lane 12', 'Mill Street 4', 'Garden Row 31', 'Bridge Road 8', 'Orchard Way 77'].map((stop, index) => <ListRow key={stop} id={stop} title={stop} leading={{kind: 'icon', icon: <span className="text-xs font-semibold tabular-nums">{index + 1}</span>}} />)}
    </ListView></div>
    <div className="min-w-0 flex-1"><DrawnMap route /></div>
  </div>,
  'map-marker': () => <DrawnMap><Pin x={26} y={42} number={1} /><Pin x={70} y={84} number={3} /><Pin x={54} y={64} number={2} label="Mill Street 4" isSelected /></DrawnMap>,
  'map-view': () => <DrawnMap><Pin x={24} y={48} /><Pin x={52} y={36} /><Pin x={72} y={72} /><Pin x={40} y={82} /></DrawnMap>,
  'map-route': () => <DrawnMap route />,
  'map-area': () => <DrawnMap area="show" />,
  'map-provider': () => <DrawnMap />,
  'project-card': () => <ProjectCard title="Ridge loop" subtitle="Trailhead" status={<Badge tone="success">On track</Badge>}><div className="flex items-center justify-between gap-3"><AvatarGroup max={3}><Avatar size="sm" name="Nora Lind" /><Avatar size="sm" name="Ben Achterberg" /><Avatar size="sm" name="Priya Nair" /></AvatarGroup><ProgressPill value={64} /></div></ProjectCard>,
  'record-preview': () => <Layer><div className="p-3"><RecordPreview type="feature" displayId="TRL-39" title="Offline maps" status={{label: 'In progress', tone: 'info'}} properties={[{label: 'Project', value: 'Map'}, {label: 'Owner', value: 'Tomas Reyes'}]} /></div></Layer>,
  'review-row': () => <div className="overflow-hidden rounded-card shadow-card"><ReviewRow context={<p>Hanna asks if her bouquet is ready.</p>} summary={<p>“Yes, you can pick it up from 14:00.”</p>} review={<Button>Send reply</Button>} /></div>,
  table: () => <Card><Table>
    <TableHeader><TableRow><TableHead>Flower</TableHead><TableHead>Supplier</TableHead><TableHead align="end">Stems</TableHead></TableRow></TableHeader>
    <TableBody>{([['White tulips', 'De Vries', '480'], ['Winter roses', 'Rosenhof', '160'], ['Lavender', 'Mas Provence', '620']] as const).map(([name, from, count]) => <TableRow key={name}><TableCell>{name}</TableCell><TableCell>{from}</TableCell><TableCell align="end">{count}</TableCell></TableRow>)}</TableBody>
  </Table></Card>,
  'record-row': () => <Card padding="sm">{RECORDS.map(summary => <RecordRow key={summary.id} summary={summary} density="default" />)}</Card>,
  'work-item-row': () => <Card padding="sm"><WorkItemList aria-label="Tasks" compact>
    <WorkItemRow item={{id: '1', name: 'Draw the winter route'}} identifier="TRL-61" leading={{kind: 'status', category: 'done'}} metadata={<Badge size="sm" tone="success">Done</Badge>} />
    <WorkItemRow item={{id: '2', name: 'Check the bridge at km 6'}} identifier="TRL-62" leading={{kind: 'status', category: 'in-progress'}} metadata={<ProgressPill variant="ghost" value={40} />} />
    <WorkItemRow item={{id: '3', name: 'Order new signs'}} identifier="TRL-63" leading={{kind: 'status', category: 'todo'}} metadata={<Badge size="sm">2 pts</Badge>} />
  </WorkItemList></Card>,
  'property-value': () => <div className="flex flex-col gap-2"><PropertyValue leading={{kind: 'avatar', name: 'Nora Lind'}}>Nora Lind</PropertyValue><PropertyValue icon={<Icon as={Clock} tone="tertiary" />}>2h 30m</PropertyValue><PropertyValue leading={{kind: 'priority', level: 'high'}}>High</PropertyValue></div>,
  kbd: () => <div className="flex flex-col items-center gap-3"><KbdGroup shortcut="mod+k" /><KbdGroup shortcut="mod+shift+p" /></div>,
  icon: () => <div className="flex items-center gap-3"><IconTile as={Rocket} tone="primary" size="lg" /><IconTile as={Check} tone="success" size="lg" /><IconTile as={TriangleAlert} tone="warning" size="lg" /><Icon as={Sparkles} size="xl" /><Icon as={Inbox} size="lg" tone="secondary" /></div>,
  'date-text': () => <div className="flex flex-col items-center gap-1.5"><DateText value="2026-12-30" format="date" /><span className="text-foreground-secondary"><DateText value="2026-12-30T09:12:00Z" format="dateTime" timeZone="UTC" /></span></div>,
  'country-flag': () => <div className="grid grid-cols-5 gap-3">{['NL', 'DE', 'FR', 'IT', 'ES', 'GB', 'SE', 'BR', 'JP', 'US'].map(country => <CountryFlag key={country} country={country as 'NL'} size="md" />)}</div>,
  'inline-status': () => <div className="flex flex-col gap-2"><InlineStatus tone="success">All routes measured</InlineStatus><InlineStatus tone="warning">8 routes without a length</InlineStatus></div>,
  prose: () => <Prose density="compact"><h2>Ridge loop in winter</h2><p>The path is <strong>clear up to 900 m</strong>. Bring:</p><ul><li>a headlamp</li><li>warm gloves</li></ul><blockquote>Turn back when the wind picks up.</blockquote></Prose>,
  option: () => <Layer><LayerRows>
    <LayerRow label="In progress" leading={{kind: 'status', category: 'in-progress'}} /><LayerRow label="High" leading={{kind: 'priority', level: 'high'}} />
    <LayerRow label="Nora Lind" leading={{kind: 'avatar', name: 'Nora Lind'}} /><LayerRow label="Bouquets" leading={{kind: 'icon', icon: <Icon as={Flower2} />}} /><LayerRow label="Blue" leading={{kind: 'color', color: 'var(--primary)'}} />
  </LayerRows></Layer>,
};
