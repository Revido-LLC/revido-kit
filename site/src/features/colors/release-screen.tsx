'use client';

import {useState, useSyncExternalStore} from 'react';
import {
  AppFrame, Avatar, Badge, Button, Card, ListRow, ListView, PageBar, PageContent, PageProvider, ProgressRing, SectionHeading, Sidebar, SidebarContent, SidebarGroup,
  SidebarHeader, SidebarItem, SidebarProvider, SidebarTrigger, StackedBarChart, Switch,
} from '@revido/kit';
import {ChartNoAxesColumn, Inbox, Rocket, Route, Users} from 'lucide-react';
import {AppLogo} from '../home/apps/app-logo';

const WEEKS = [['49', 1180, 560], ['50', 1420, 740], ['51', 1710, 880], ['52', 2140, 1130]]
  .map(([label, hikes, rides]) => ({label: `W${label}`, values: {hikes: Number(hikes), rides: Number(rides)}}));
const WORK = [
  {id: 'map', title: 'Offline maps for a whole region', who: 'Tomas Reyes', state: 'Done', tone: 'success'},
  {id: 'link', title: 'Share a route with a link', who: 'Nora Lind', state: 'In review', tone: 'primary'},
  {id: 'chart', title: 'Elevation chart on small phones', who: 'Ben Achterberg', state: 'Late', tone: 'danger'},
  {id: 'search', title: 'Faster search for huts', who: 'Priya Nair', state: 'To do', tone: 'neutral'},
] as const;

/** The chart keeps its bars at one width, so a phone has room for one fewer. */
const PHONE = '(max-width: 480px)';
const onPhone = (changed: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};

/** One page of a hiking app's team: fills, tints, text, lines, charts and statuses, all from one theme. */
export function ReleaseScreen() {
  const phone = useSyncExternalStore(onPhone, () => window.matchMedia(PHONE).matches, () => false);
  const [published, setPublished] = useState(false);
  return <SidebarProvider><PageProvider>
    <AppFrame contentAs="div" sidebar={<Sidebar role="region" aria-label="Trailhead">
      <SidebarHeader><AppLogo icon={Rocket} name="Trailhead" /></SidebarHeader>
      <SidebarContent aria-label="Pages of Trailhead"><SidebarGroup>
        <SidebarItem icon={<Inbox />} count={3}>Inbox</SidebarItem>
        <SidebarItem icon={<Rocket />} aria-current="true">Releases</SidebarItem>
        <SidebarItem icon={<Route />}>Routes</SidebarItem>
        <SidebarItem icon={<ChartNoAxesColumn />}>Numbers</SidebarItem>
        <SidebarItem icon={<Users />}>People</SidebarItem>
      </SidebarGroup></SidebarContent>
    </Sidebar>}>
      <PageBar headingLevel={2} crumbs={[{label: 'Winter release'}]} leading={<SidebarTrigger label="Open the menu of Trailhead" />} trailing={<Button size="sm" onPress={() => setPublished(now => !now)}>{published ? 'Take offline' : 'Publish'}</Button>} />
      <PageContent>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Card padding="md"><StackedBarChart title="Hikes and rides per week" data={phone ? WEEKS.slice(1) : WEEKS} series={[{id: 'hikes', label: 'Hikes'}, {id: 'rides', label: 'Rides'}]} /></Card>
          <Card padding="md"><div className="flex h-full flex-col items-center justify-center gap-4">
            <ProgressRing size="lg" value={published ? 100 : 72} label="Ready" caption="Ready" />
            <Badge tone={published ? 'success' : 'primary'}>{published ? 'Published' : 'Planned for 8 Jan'}</Badge>
            <Switch defaultSelected>Tell the testers</Switch>
          </div></Card>
          <div className="flex min-w-0 flex-col gap-2 xl:col-span-2">
            <SectionHeading level={3} title="In this release" count={WORK.length} />
            <ListView aria-label="In this release" selectionMode="single" defaultSelectedKeys={['link']}>
              {WORK.map(({id, title, who, state, tone}) => <ListRow key={id} id={id} textValue={title} title={title} trailing={<span className="flex items-center gap-2"><Badge size="sm" tone={tone}>{state}</Badge><Avatar size="sm" name={who} /></span>} />)}
            </ListView>
          </div>
        </div>
      </PageContent>
    </AppFrame>
  </PageProvider></SidebarProvider>;
}
