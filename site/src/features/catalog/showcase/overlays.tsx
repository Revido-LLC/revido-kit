'use client';
import {Badge, Button, DateText, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Icon, NumberField, PersonName, PropertyField, PropertySelect, Select, StatusLabel, TextField} from '@revido/kit';
import {Archive, ChevronLeft, ChevronRight, Copy, Ellipsis, Link2, Pencil, Trash2} from 'lucide-react';
import {Layer, LayerRow, LayerRows, PageBehind} from './parts';
import {Scenery} from './scenery';
import {STATUSES} from './view-data';
import type {Showcase} from './index';

const nothing = () => {};
const ROOMS = [{id: 'hut', label: 'Mountain hut'}, {id: 'hotel', label: 'Hotel in the valley'}];

export const showcase: Showcase = {
  dialog: () => <Layer kind="dialog">
    <DialogHeader><DialogTitle>Share Ridge loop</DialogTitle><DialogDescription>Anyone with the link can see the route.</DialogDescription></DialogHeader>
    <DialogBody><TextField label="Link" defaultValue="trailhead.example/ridge-loop" copyable isReadOnly /><Select label="They can" items={[{id: 'view', label: 'Only look'}, {id: 'edit', label: 'Change it'}]} selectedKey="view" onSelectionChange={nothing} /></DialogBody>
    <DialogFooter><Button variant="outline">Cancel</Button><Button>Send invite</Button></DialogFooter>
  </Layer>,
  menu: () => <div className="flex flex-col items-end gap-1.5"><Button variant="outline" size="icon" aria-label="More"><Icon as={Ellipsis} /></Button><Layer><LayerRows>
    <LayerRow label="Edit" leading={{kind: 'icon', icon: <Icon as={Pencil} />}} shortcut="E" isActive /><LayerRow label="Duplicate" leading={{kind: 'icon', icon: <Icon as={Copy} />}} shortcut="D" /><LayerRow label="Copy link" leading={{kind: 'icon', icon: <Icon as={Link2} />}} /><LayerRow label="Archive" leading={{kind: 'icon', icon: <Icon as={Archive} />}} />
  </LayerRows><div className="h-px bg-border-subtle" /><LayerRows><LayerRow label="Delete" tone="danger" leading={{kind: 'icon', icon: <Icon as={Trash2} tone="inherit" />}} /></LayerRows></Layer></div>,
  sheet: () => <PageBehind><Layer kind="dialog"><DialogHeader><DialogTitle>Edit booking</DialogTitle></DialogHeader><DialogBody><TextField label="Name" defaultValue="Hanna Vos" /><NumberField label="Guests" defaultValue={4} /><Select label="Stay" items={ROOMS} selectedKey="hut" onSelectionChange={nothing} /></DialogBody><DialogFooter><Button variant="outline">Cancel</Button><Button>Save</Button></DialogFooter></Layer></PageBehind>,
  'record-drawer': () => <PageBehind><Layer kind="dialog"><DialogHeader><span className="text-xs text-foreground-tertiary">TRL-39</span><DialogTitle>Offline maps for a whole region</DialogTitle></DialogHeader><DialogBody>
    <PropertyField label="Status" layout="row"><PropertySelect label="Status" options={STATUSES} value="doing" onChange={nothing} /></PropertyField><PropertyField label="Owner" layout="row"><PersonName name="Tomas Reyes" /></PropertyField><PropertyField label="Due" layout="row"><DateText value="2027-01-15" format="date" /></PropertyField>
    <p className="text-foreground-secondary">Hikers lose the map when the signal drops. Let them save a region first.</p></DialogBody></Layer></PageBehind>,
  peek: () => <PageBehind><Layer kind="dialog"><DialogHeader><DialogTitle>Lake path</DialogTitle><DialogDescription>9 km, two and a half hours</DialogDescription></DialogHeader><div className="h-28 shrink-0"><Scenery /></div><DialogBody><div className="flex flex-col gap-2 pt-4"><StatusLabel category="done">Open today</StatusLabel><p className="text-foreground-secondary">A little ice near the pier.</p></div></DialogBody></Layer></PageBehind>,
  'alert-dialog': () => <Layer kind="dialog"><DialogHeader><DialogTitle>Delete Ridge loop?</DialogTitle><DialogDescription>Its 48 photos go too. This cannot be undone.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline">Cancel</Button><Button variant="danger">Delete route</Button></DialogFooter></Layer>,
  'hover-card': () => <div className="flex flex-col items-start gap-2"><Layer><div className="flex flex-col gap-3 p-3"><div className="flex items-start justify-between gap-3"><PersonName name="Priya Nair" description="Guide, Alps" size="lg" /><Badge tone="success">Free</Badge></div><p className="text-foreground-secondary">Leads the Ridge loop on Saturday.</p></div></Layer><span className="ps-3 font-medium text-primary-text underline">@Priya Nair</span></div>,
  tooltip: () => <div className="flex flex-col items-center gap-1.5"><span className="rounded-control border border-border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-popover">Archive</span><Button variant="outline" size="icon" aria-label="Archive"><Icon as={Archive} /></Button></div>,
  popover: () => <div className="flex flex-col items-start gap-1.5"><Button variant="outline" size="sm">Estimate: 8 pts</Button><Layer><div className="flex flex-col gap-3 p-3"><NumberField label="Estimate" defaultValue={8} /><div className="flex justify-end gap-2"><Button size="sm" variant="ghost">Clear</Button><Button size="sm">Save</Button></div></div></Layer></div>,
  'image-viewer': () => <div className="grid h-full w-full grid-cols-1 grid-rows-1"><div className="col-start-1 row-start-1 min-h-0"><Scenery tone="dusk" /></div><div className="relative col-start-1 row-start-1 flex items-center justify-between p-3"><Button variant="secondary" size="icon" aria-label="Previous"><Icon as={ChevronLeft} /></Button><Button variant="secondary" size="icon" aria-label="Next"><Icon as={ChevronRight} /></Button></div></div>,
  'overlay-host': () => <Layer kind="dialog"><DialogHeader><DialogTitle>Assign a guide</DialogTitle></DialogHeader><DialogBody><div className="flex flex-col gap-1.5 pb-2"><Button variant="outline">Choose a person</Button><Layer><LayerRows><LayerRow label="Nora Lind" leading={{kind: 'avatar', name: 'Nora Lind'}} isActive /><LayerRow label="Priya Nair" leading={{kind: 'avatar', name: 'Priya Nair'}} /></LayerRows></Layer></div></DialogBody></Layer>,
};
