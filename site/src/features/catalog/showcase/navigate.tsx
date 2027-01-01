'use client';
import {
  Breadcrumbs, Card, Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandTrigger, Dialog, FilterChips, Icon, Link, ListRowButton, ListRows, Pagination,
  SegmentedControl, SidebarContent, SidebarGroup, SidebarItem, SidebarProvider, SortMenu, DisplayOptions, StepDots, Steps, Tab, TabList, Tabs, type FilterField,
} from '@revido/kit';
import {BookOpen, CalendarDays, CircleDot, Columns3, Inbox, LayoutList, ListFilter, Plus, Route, UserRound, Users} from 'lucide-react';
import {Layer, LayerLabel, LayerRow, LayerRows} from './parts';
import {LAYOUTS, SORTS, STATUSES} from './view-data';
import type {Showcase} from './index';

const nothing = () => {};
const SORT = {field: 'due', direction: 'asc'} as const;
const DISPLAY = {layout: 'board', properties: []};
const FIELDS: FilterField[] = [
  {id: 'status', label: 'Status', options: STATUSES.map(({id, label}) => ({value: id, label}))},
  {id: 'owner', label: 'Owner', options: [{value: 'nora', label: 'Nora Lind'}, {value: 'ben', label: 'Ben Achterberg'}]},
];

export const showcase: Showcase = {
  command: () => <Dialog inline aria-label="Commands"><Command label="Commands" shouldFilter={false}>
    <CommandInput placeholder="Type a command or search" />
    <CommandList>
      <CommandGroup heading="Go to">
        <CommandItem leading={{kind: 'icon', icon: <Inbox />}} shortcut="G I">Inbox</CommandItem>
        <CommandItem leading={{kind: 'icon', icon: <Route />}} shortcut="G R">Routes</CommandItem>
        <CommandItem leading={{kind: 'icon', icon: <Users />}} shortcut="G P">People</CommandItem>
      </CommandGroup>
      <CommandGroup heading="Do">
        <CommandItem leading={{kind: 'icon', icon: <Plus />}} shortcut="C">New task</CommandItem>
        <CommandItem leading={{kind: 'icon', icon: <CalendarDays />}}>Plan a hike</CommandItem>
      </CommandGroup>
    </CommandList>
  </Command></Dialog>,
  sidebar: () => <div className="flex h-84 overflow-hidden rounded-card border border-border bg-sidebar p-2"><SidebarProvider><div className="flex w-full flex-col"><SidebarContent>
    <SidebarGroup><SidebarItem icon={<Inbox />} count={3}>Inbox</SidebarItem><SidebarItem icon={<CalendarDays />}>Calendar</SidebarItem></SidebarGroup>
    <SidebarGroup label="Projects"><SidebarItem icon={<CircleDot />} aria-current="true" count={9} countTone="quiet">All work</SidebarItem><SidebarItem icon={<Route />} count={3} countTone="quiet">Routes</SidebarItem><SidebarItem icon={<BookOpen />} count={1} countTone="quiet">Journal</SidebarItem></SidebarGroup>
  </SidebarContent></div></SidebarProvider></div>,
  tabs: () => <Tabs defaultSelectedKey="overview"><TabList aria-label="Route">{['Overview', 'Map', 'Reviews', 'Photos'].map(label => <Tab key={label} id={label.toLowerCase()}>{label}</Tab>)}</TabList></Tabs>,
  'segmented-control': () => <SegmentedControl aria-label="View" value="board" onChange={nothing} options={[{value: 'board', label: 'Board', leading: {kind: 'icon', icon: <Columns3 />}}, {value: 'list', label: 'List', leading: {kind: 'icon', icon: <LayoutList />}}, {value: 'calendar', label: 'Calendar', leading: {kind: 'icon', icon: <CalendarDays />}}]} />,
  'step-dots': () => <div className="flex flex-col items-center gap-5"><StepDots count={5} defaultStep={2} /><StepDots count={4} defaultStep={2} variant="lines" /></div>,
  'filter-bar': () => <div className="flex flex-col gap-2">
    <FilterChips fields={FIELDS} value={{status: {values: ['doing']}}} onChange={nothing} />
    <Layer><LayerRows><LayerLabel>Filter by</LayerLabel><LayerRow label="Status" leading={{kind: 'icon', icon: <Icon as={CircleDot} />}} isActive hasSubmenu /><LayerRow label="Owner" leading={{kind: 'icon', icon: <Icon as={UserRound} />}} hasSubmenu /><LayerRow label="Due date" leading={{kind: 'icon', icon: <Icon as={CalendarDays} />}} hasSubmenu /><LayerRow label="Label" leading={{kind: 'icon', icon: <Icon as={ListFilter} />}} hasSubmenu /></LayerRows></Layer>
  </div>,
  'sort-menu': () => <div className="flex flex-col items-start gap-1.5"><SortMenu options={SORTS} value={SORT} defaultValue={SORT} onChange={nothing} /><Layer><LayerRows><LayerLabel>Sort by</LayerLabel>{SORTS.map(({id, label, leading}) => <LayerRow key={id} label={label} leading={leading} selectionMode="single" isSelected={id === 'due'} isActive={id === 'due'} />)}</LayerRows></Layer></div>,
  'display-options': () => <div className="flex flex-col items-start gap-1.5"><DisplayOptions layouts={LAYOUTS} value={DISPLAY} defaultValue={DISPLAY} onChange={nothing} /><Layer><div className="flex flex-col gap-3 p-3"><SegmentedControl aria-label="Layout" value="board" onChange={nothing} options={[{value: 'board', label: 'Board'}, {value: 'list', label: 'List'}]} /><div className="flex flex-col">{['Owner', 'Due date', 'Estimate', 'Labels'].map((label, index) => <LayerRow key={label} label={label} selectionMode="multiple" isSelected={index < 3} />)}</div></div></Layer></div>,
  steps: () => <Steps currentStep="parcels" steps={[{id: 'address', label: 'Address'}, {id: 'parcels', label: 'Parcels'}, {id: 'courier', label: 'Courier'}, {id: 'check', label: 'Check'}]} />,
  pagination: () => <Pagination page={3} pageSize={10} total={128} onPageChange={nothing} />,
  'list-row-button': () => <Card><ListRows role="group" aria-label="Messages"><ListRowButton title="Winter opening hours" description="A draft for the website" meta="10:32" selected /><ListRowButton title="Welcome reply" description="A team template" /></ListRows></Card>,
  breadcrumbs: () => <Breadcrumbs items={[{label: 'Routes', href: '#'}, {label: 'Alps', href: '#alps'}, {label: 'Ridge loop'}]} />,
  'command-trigger': () => <CommandTrigger label="Search" shortcut="⌘K" />,
  link: () => <p className="text-base">See the <Link href="#">trail map</Link></p>,
};
