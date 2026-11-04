'use client';

import {useEffect, useState} from 'react';
import {
  Avatar, Badge, Button, DataTable, Label, Link, SegmentedControl, StatCard,
  Tab, TabList, TabPanel, Tabs, Textarea, createDataTableColumnHelper,
} from '@revido-llc/kit';
import {Monitor, Smartphone} from 'lucide-react';
import {StudioSlot, useStudio} from '../features/studio/provider';
import {positioning} from '../features/home/positioning';
import styles from './home.module.css';

const examples = ['Project dashboard', 'Client portal', 'Task board', 'Settings'];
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
  const {mounted:studioReady,generationAvailable,prompt,error:studioError,setPrompt:updatePrompt,submit}=useStudio();
  const [mode,setMode]=useState<'desktop'|'mobile'>('desktop');
  const [hydrated,setHydrated]=useState(false);
  useEffect(()=>setHydrated(true),[]);
  return <main><section className="hero" id="compose">
    <div className="hero-copy">
      <Badge tone="primary" className={styles.eyebrow}>{positioning.eyebrow}</Badge>
      <h1>Beautiful components.<br/><span>Pages you can make your own.</span></h1>
      <p>{positioning.description}</p>
      <Link href="/components">Explore components <span aria-hidden="true">↗</span></Link>
    </div>
    <div className="composer">
      <Label htmlFor="prompt" className={styles.promptLabel}>What page do you want to build?</Label>
      <div className="prompt-row">
        <Textarea id="prompt" value={prompt} onChange={event=>updatePrompt(event.target.value)} placeholder="A client dashboard with project progress, invoices, and recent activity"/>
        <Button disabled={!generationAvailable} onPress={submit} title={generationAvailable ? undefined : 'The page composer is being connected'}>{positioning.submit} <span aria-hidden="true">↗</span></Button>
      </div>
      <div className="composer-foot"><span>Try an example</span>{examples.map(item=><Button key={item} variant="outline" size="xs" onPress={()=>updatePrompt(`Create a ${item.toLowerCase()}`)}>{item} <span aria-hidden="true">↗</span></Button>)}</div>
      {studioError && <p className="availability" role="alert">{studioError}</p>}
      {!generationAvailable && <p className="availability">Page generation is being connected. Explore the curated example below.</p>}
    </div>
    <StudioSlot mode="embedded"/>
    <div className="stage" hidden={studioReady}>
      <div className="stage-top"><div><span className="live-dot"/> Curated example <span className="stage-sub">· &nbsp; Project dashboard</span></div><div className={styles.previewControls}>
        <SegmentedControl aria-label="Preview size" size="sm" iconOnly value={mode} onChange={setMode} options={previewOptions}/><span className="stage-sub">Sample data</span>
      </div></div>
      <div className="canvas"><div className={'app-preview '+styles.appPreview+' '+(mode==='mobile'?'preview-mobile '+styles.mobile:'')}>
        <aside className="sidebar"><div className="app-brand"><span className="app-icon">R</span> Revido <span>⌄</span></div><div className="workspace-label">WORKSPACE</div>{['◈  Overview','▧  Projects','◷  Tasks','◉  Team'].map((item,index)=><div className={'side-item '+(index===1?'active':'')} key={item}>{item}</div>)}<div className="sidebar-bottom">◌ &nbsp; Settings</div></aside>
        <div className="app-main"><div className="app-bar"><span>Projects <span className="muted"> / </span> <strong>Website refresh</strong></span><Avatar name="Alex Lee" size="sm"/></div>
          <div className="app-content"><div className="breadcrumbs">PROJECT OVERVIEW <span>↗</span></div><div className="project-title"><div><h2>Website refresh</h2><p>A better home for everything we do.</p></div><Badge tone="success">On track</Badge></div>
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
      <div className="stage-bottom"><span>✳ &nbsp; Built with Revido Kit</span><span>Explore what’s possible &nbsp; ↗</span></div>
    </div>
  </section>
  <section className="intro"><div><span className="section-number">01 / THE KIT</span><h2>Everything you need<br/><em>to make it yours.</em></h2></div><div><p>Thoughtful foundations for the details that matter. Explore real components, bring ideas together, and build something people love to use.</p><Link href="/components">Browse the kit <span aria-hidden="true">↗</span></Link></div></section>
  <section className="features"><article><span>01</span><h3>Explore components</h3><p>Discover the building blocks behind every interface.</p><Link href="/components">Browse components <span aria-hidden="true">↗</span></Link></article><article><span>02</span><h3>Start with a page</h3><p>See complete interfaces made with the same kit.</p><Link href="/examples">Explore examples <span aria-hidden="true">↗</span></Link></article><article><span>03</span><h3>Make it yours</h3><p>Install the kit and bring your idea into React.</p><Link href="/docs">Read the docs <span aria-hidden="true">↗</span></Link></article></section>
  </main>;
}
