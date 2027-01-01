'use client';
import {Badge, Button, DateText, Dialog, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Icon, Menu, MenuItem, MenuSeparator, NumberField, PersonName, Popover, PropertyField, PropertySelect, Select, Sheet, SheetBody, SheetDescription, SheetFooter, SheetHeader, SheetTitle, StatusLabel, TextField} from '@revido/kit';
import {Archive, ChevronLeft, ChevronRight, Copy, Ellipsis, Link2, Pencil, Trash2} from 'lucide-react';
import {Layer, LayerRow, LayerRows, PageBehind} from './parts';
import {Scenery} from './scenery';
import {STATUSES} from './view-data';
import type {Showcase} from './index';

const nothing = () => {};
const ROOMS = [{id: 'hut', label: 'Mountain hut'}, {id: 'hotel', label: 'Hotel in the valley'}];

export const showcase: Showcase = {
  dialog: () => <Dialog inline>
    <DialogHeader><DialogTitle>Share Ridge loop</DialogTitle><DialogDescription>Anyone with the link can see the route.</DialogDescription></DialogHeader>
    <DialogBody><TextField label="Link" defaultValue="trailhead.example/ridge-loop" copyable isReadOnly /><Select label="They can" items={[{id: 'view', label: 'Only look'}, {id: 'edit', label: 'Change it'}]} selectedKey="view" onSelectionChange={nothing} /></DialogBody>
    <DialogFooter><Button variant="outline">Cancel</Button><Button>Send invite</Button></DialogFooter>
  </Dialog>,
  menu: () => <div className="flex flex-col items-end-safe gap-1.5"><Button variant="outline" size="icon" aria-label="More"><Icon as={Ellipsis} /></Button><Menu inline size="compact" aria-label="Ridge loop">
    <MenuItem leading={{kind: 'icon', icon: <Icon as={Pencil} />}} shortcut="E">Edit</MenuItem><MenuItem leading={{kind: 'icon', icon: <Icon as={Copy} />}} shortcut="D">Duplicate</MenuItem><MenuItem leading={{kind: 'icon', icon: <Icon as={Link2} />}}>Copy link</MenuItem><MenuItem leading={{kind: 'icon', icon: <Icon as={Archive} />}}>Archive</MenuItem>
    <MenuSeparator /><MenuItem tone="danger" leading={{kind: 'icon', icon: <Icon as={Trash2} tone="inherit" />}}>Delete</MenuItem>
  </Menu></div>,
  sheet: () => <PageBehind><Sheet inline size="sm"><SheetHeader><SheetTitle>Edit booking</SheetTitle></SheetHeader><SheetBody><TextField label="Name" defaultValue="Hanna Vos" /><NumberField label="Guests" defaultValue={4} /><Select label="Stay" items={ROOMS} selectedKey="hut" onSelectionChange={nothing} /></SheetBody><SheetFooter><Button variant="outline">Cancel</Button><Button>Save</Button></SheetFooter></Sheet></PageBehind>,
  'record-drawer': () => <PageBehind><Sheet inline size="sm"><SheetHeader><span className="text-xs text-foreground-tertiary">TRL-39</span><SheetTitle>Offline maps for a whole region</SheetTitle></SheetHeader><SheetBody>
    <PropertyField label="Status" layout="row"><PropertySelect label="Status" options={STATUSES} value="doing" onChange={nothing} /></PropertyField><PropertyField label="Owner" layout="row"><PersonName name="Tomas Reyes" /></PropertyField><PropertyField label="Due" layout="row"><DateText value="2027-01-15" format="date" /></PropertyField>
    <p className="text-foreground-secondary">Hikers lose the map when the signal drops. Let them save a region first.</p></SheetBody></Sheet></PageBehind>,
  peek: () => <PageBehind><Sheet inline size="sm"><SheetHeader><SheetTitle>Lake path</SheetTitle><SheetDescription>9 km, two and a half hours</SheetDescription></SheetHeader><div className="h-28 shrink-0"><Scenery /></div><SheetBody><div className="flex flex-col gap-2 pt-4"><StatusLabel category="done">Open today</StatusLabel><p className="text-foreground-secondary">A little ice near the pier.</p></div></SheetBody></Sheet></PageBehind>,
  'alert-dialog': () => <Dialog inline role="alertdialog" size="sm"><DialogHeader><DialogTitle>Delete Ridge loop?</DialogTitle><DialogDescription>Its 48 photos go too. This cannot be undone.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline">Cancel</Button><Button variant="danger">Delete route</Button></DialogFooter></Dialog>,
  'hover-card': () => <div className="flex flex-col items-start gap-2"><Layer><div className="flex flex-col gap-3 p-3"><div className="flex items-start justify-between gap-3"><PersonName name="Priya Nair" description="Guide, Alps" size="lg" /><Badge tone="success">Free</Badge></div><p className="text-foreground-secondary">Leads the Ridge loop on Saturday.</p></div></Layer><span className="ps-3 font-medium text-primary-text underline">@Priya Nair</span></div>,
  tooltip: () => <div className="flex flex-col items-center gap-1.5"><span className="rounded-control border border-border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-popover">Archive</span><Button variant="outline" size="icon" aria-label="Archive"><Icon as={Archive} /></Button></div>,
  popover: () => <div className="flex flex-col items-start gap-1.5"><Button variant="outline" size="sm">Estimate: 8 pts</Button><Popover inline size="xs" aria-label="Estimate"><div className="flex flex-col gap-3"><NumberField label="Estimate" defaultValue={8} /><div className="flex justify-end gap-2"><Button size="sm" variant="ghost">Clear</Button><Button size="sm">Save</Button></div></div></Popover></div>,
  'image-viewer': () => <div className="grid h-full w-full grid-cols-1 grid-rows-1"><div className="col-start-1 row-start-1 min-h-0"><Scenery tone="dusk" /></div><div className="relative col-start-1 row-start-1 flex items-center justify-between p-3"><Button variant="secondary" size="icon" aria-label="Previous"><Icon as={ChevronLeft} /></Button><Button variant="secondary" size="icon" aria-label="Next"><Icon as={ChevronRight} /></Button></div></div>,
  'overlay-host': () => <Dialog inline size="sm"><DialogHeader><DialogTitle>Assign a guide</DialogTitle></DialogHeader><DialogBody><div className="flex flex-col gap-1.5 pb-2"><Button variant="outline">Choose a person</Button><Layer><LayerRows><LayerRow label="Nora Lind" leading={{kind: 'avatar', name: 'Nora Lind'}} isActive /><LayerRow label="Priya Nair" leading={{kind: 'avatar', name: 'Priya Nair'}} /></LayerRows></Layer></div></DialogBody></Dialog>,
};
