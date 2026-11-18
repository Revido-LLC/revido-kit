'use client';

import {useEffect, useState} from 'react';
import {
  Avatar, Badge, Button, Card, DataTable, Icon, InlineStatus, Link, SegmentedControl, Sidebar,
  SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, StatCard,
  Tab, TabList, TabPanel, Tabs, TextField, createDataTableColumnHelper,
} from '@revido-llc/kit';
import {ArrowUpRight, ChevronDown, CircleDashed, LayoutGrid, ListTodo, Monitor, Settings, Smartphone, SwatchBook, Users} from 'lucide-react';
import {StudioSlot, useStudio} from '../features/studio/provider';
import {BrandGuideDialog} from '../features/brand/brand-guide';
import {positioning} from '../features/home/positioning';
import styles from './home.module.css';
import {RevidoMark} from '../features/brand/revido-mark';

const examples = ['Project dashboard', 'Client portal', 'Task board', 'Settings'];
const sideItems = [
  {icon: LayoutGrid, label: 'Overview', active: false},
  {icon: ListTodo, label: 'Projects', active: true},
  {icon: CircleDashed, label: 'Tasks', active: false},
  {icon: Users, label: 'Team', active: false},
] as const;
type Task = {id:string;name:string;owner:string;status:string;tone:'info'|'warning'|'success';date:string};
const tasks:Task[] = [
  {id:'foundations', name:'Design system foundations', owner:'Alex Lee', status:'In progress', tone:'info', date:'Nov 12'},
  {id:'portal', name:'Client portal experience', owner:'Morgan Kim', status:'In review', tone:'warning', date:'Nov 15'},
  {id:'reporting', name:'Dashboard and reporting', owner:'Sam Reed', status:'Done', tone:'success', date:'Nov 18'},
];
const columns = createDataTableColumnHelper<Task>().columns([
  createDataTableColumnHelper<Task>().accessor('name', {header:'Task'}),
  createDataTableColumnHelper<Task>().accessor('status', {header:'Status', cell:({row})=><Badge tone={row.original.tone}>{row.original.status}</Badge>}),
  createDataTableColumnHelper<Task>().accessor('date', {header:'Due'}),
  createDataTableColumnHelper<Task>().accessor('owner', {header:'Owner', cell:({row})=><Avatar name={row.original.owner} size="sm"/>}),
]);
const previewOptions = [
  {value:'desktop' as const, label:'Desktop preview', leading:{kind:'icon' as const, icon:<Monitor/>}},
  {value:'mobile' as const, label:'Mobile preview', leading:{kind:'icon' as const, icon:<Smartphone/>}},
];

function TaskList() {
  return <div className={styles.tasks}>
    <div className="table-heading"><div><h3>Project tasks</h3><p>The work moving things forward.</p></div><Badge tone="neutral">3 tasks</Badge></div>
    <DataTable aria-label="Project tasks" data={tasks} columns={columns} hidePagination />
  </div>;
}

export default function Home() {
  const {mounted:studioReady,generationAvailable,prompt,error:studioError,setPrompt:updatePrompt,submit,brand,setBrand}=useStudio();
  const [brandOpen,setBrandOpen]=useState(false);
  // The composer CTA stays enabled. When generation is not wired in this
  // environment (local dev), pressing it scrolls to the curated example
  // instead of no-op’ing into a fake composer call.
  const pressGenerate=()=>{if(generationAvailable){submit();return}document.getElementById('curated-example')?.scrollIntoView({behavior:'smooth',block:'start'})};
  const [mode,setMode]=useState<'desktop'|'mobile'>('desktop');
  const [hydrated,setHydrated]=useState(false);
  useEffect(()=>setHydrated(true),[]);
  return <main><section className="hero" id="compose">
    <div className="hero-copy">
      <Badge tone="primary" className={styles.eyebrow}>{positioning.eyebrow}</Badge>
      <h1>Beautiful components.<br/><span>Pages you can make your own.</span></h1>
      <p>{positioning.description}</p>
      <Link href="/components">Explore components <Icon as={ArrowUpRight} size="sm" /></Link>
    </div>
    <Card className="composer" padding="md">
      <TextField multiline label="What page do you want to build?" value={prompt} onChange={updatePrompt} placeholder="A client dashboard with project progress, invoices, and recent activity" inputClassName="composer-input" />
      <div className="composer-foot">
        <span>Try an example</span>{examples.map(item=><Button key={item} variant="outline" size="xs" onPress={()=>updatePrompt(`Create a ${item.toLowerCase()}`)}>{item}</Button>)}
        <span className="composer-actions">
          <Button variant="outline" size="sm" onPress={() => setBrandOpen(true)} title="Brand guide"><Icon as={SwatchBook} size="sm" />{brand?.name ?? 'Brand guide'}</Button>
          <Button size="lg" onPress={pressGenerate} title={generationAvailable ? undefined : 'Page generation is being connected'}>{positioning.submit} <Icon as={ArrowUpRight} size="sm" /></Button>
        </span>
      </div>
      {studioError && <InlineStatus tone="danger" role="alert">{studioError}</InlineStatus>}
      {!generationAvailable && !studioError && <InlineStatus tone="info">Page generation is being connected. Explore the curated example below.</InlineStatus>}
      <BrandGuideDialog isOpen={brandOpen} onOpenChange={setBrandOpen} value={brand} onChange={setBrand} />
    </Card>
    <StudioSlot mode="embedded"/>
    <div className="stage" id="curated-example" hidden={studioReady}>
      <div className="stage-top"><div><span className="live-dot"/> Curated example <span className="stage-sub">· &nbsp; Project dashboard</span></div><div className={styles.previewControls}>
        <SegmentedControl aria-label="Preview size" size="sm" iconOnly value={mode} onChange={setMode} options={previewOptions}/><span className="stage-sub">Sample data</span>
      </div></div>
      <div className="canvas"><div className={'app-preview '+styles.appPreview+' '+(mode==='mobile'?'preview-mobile '+styles.mobile:'')}>
        <SidebarProvider><Sidebar aria-label="Project workspace">
          <SidebarHeader><span className="app-icon">R</span> Revido <Icon as={ChevronDown} size="xs" /></SidebarHeader>
          <SidebarContent><SidebarGroup label="Workspace">{sideItems.map(({icon,label,active})=><SidebarItem key={label} icon={<Icon as={icon} size="xs" />} isActive={active}>{label}</SidebarItem>)}</SidebarGroup></SidebarContent>
          <SidebarFooter><SidebarItem icon={<Icon as={Settings} size="xs" />}>Settings</SidebarItem></SidebarFooter>
        </Sidebar></SidebarProvider>
        <div className="app-main"><div className="app-bar"><span>Projects <span className="muted"> / </span> <strong>Website refresh</strong></span><Avatar name="Alex Lee" size="sm"/></div>
          <div className="app-content"><div className="breadcrumbs">PROJECT OVERVIEW <Icon as={ArrowUpRight} size="xs" /></div><div className="project-title"><div><h2>Website refresh</h2><p>A better home for everything we do.</p></div><Badge tone="success">On track</Badge></div>
            <Tabs defaultSelectedKey="overview" className={styles.previewTabs}>
              <TabList aria-label="Project sections"><Tab id="overview">Overview</Tab><Tab id="tasks" isDisabled={!hydrated}>Tasks</Tab></TabList>
              <TabPanel id="overview"><div className={styles.metrics}>
                <StatCard label="Progress" value="68%" detail="Across 3 milestones"/>
                <StatCard label="Tasks completed" value="24 / 35" detail="Across 3 milestones"/>
                <StatCard label="Days remaining" value="12" detail="Due November 22"/>
              </div><TaskList/></TabPanel>
              <TabPanel id="tasks"><TaskList/></TabPanel>
            </Tabs>
          </div>
        </div>
      </div></div>
      <div className="stage-bottom"><span className="stage-brand"><RevidoMark size={14} /> Built with Revido Kit</span><span>Explore what’s possible &nbsp;<Icon as={ArrowUpRight} size="xs" /></span></div>
    </div>
  </section>
  <section className="intro"><div><span className="section-number">01 / THE KIT</span><h2>Everything you need<br/><em>to make it yours.</em></h2></div><div><p>Thoughtful foundations for the details that matter. Explore real components, bring ideas together, and build something people love to use.</p><Link href="/components">Browse the kit <Icon as={ArrowUpRight} size="sm" /></Link></div></section>
  <section className="features"><article><span>01</span><h3>Explore components</h3><p>Discover the building blocks behind every interface.</p><Link href="/components">Browse components <Icon as={ArrowUpRight} size="sm" /></Link></article><article><span>02</span><h3>Start with a page</h3><p>See complete interfaces made with the same kit.</p><Link href="/examples">Explore examples <Icon as={ArrowUpRight} size="sm" /></Link></article><article><span>03</span><h3>Make it yours</h3><p>Install the kit and bring your idea into React.</p><Link href="/docs">Read the docs <Icon as={ArrowUpRight} size="sm" /></Link></article></section>
  </main>;
}
