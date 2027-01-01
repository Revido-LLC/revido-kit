'use client';
import {Button, Callout, DraftStatus, EmptyState, IconTile, Notice, ProgressPill, Skeleton, Spinner} from '@revido/kit';
import {Check, Route} from 'lucide-react';
import {Layer} from './parts';
import type {Showcase} from './index';

const nothing = () => {};

export const showcase: Showcase = {
  callout: () => <div className="flex flex-col gap-3">
    <Callout tone="info" title="The clinic is closed on 1 January">Patients can still book for the week after.</Callout>
    <Callout tone="warning" title="Two invoices are late" actions={<Button size="sm" variant="outline">Send reminders</Button>}>Port &amp; Pine Hotel and Nine Oaks Steel.</Callout>
    <Callout tone="danger" title="The payment failed">Check the card number and try again.</Callout>
  </div>,
  'empty-state': () => <EmptyState density="compact" icon={Route} title="No routes yet" description="Draw your first one on the map." actionLabel="New route" onAction={nothing} />,
  toaster: () => <div className="flex flex-col gap-3">
    <Layer><div className="flex items-center gap-3 p-3"><IconTile as={Check} tone="success" /><span className="flex min-w-0 flex-1 flex-col"><span className="font-medium">Invoice sent</span><span className="text-foreground-secondary">Kestrel Coffee gets an email.</span></span></div></Layer>
    <Layer><div className="flex items-center justify-between gap-3 p-3"><span className="font-medium">Route archived</span><Button size="sm" variant="outline">Undo</Button></div></Layer>
  </div>,
  skeleton: () => <Skeleton variant="list" rows={4} />,
  notice: () => <div className="flex flex-col gap-2"><Notice tone="warning">The bridge at km 6 is closed</Notice><Notice tone="success">All guides have confirmed</Notice></div>,
  'progress-pill': () => <div className="flex flex-col items-center gap-3"><ProgressPill value={42} /><ProgressPill value={100} tone="success" /></div>,
  spinner: () => <Spinner size="lg" />,
  'draft-status': () => <div className="flex flex-col gap-2"><DraftStatus status="saving" /><DraftStatus status="saved" /><DraftStatus status="error" onRetry={nothing} /></div>,
  'top-progress-bar': () => <div className="flex flex-col overflow-hidden rounded-card border border-border bg-background"><span className="h-1 w-3/5 rounded-e-pill bg-primary" /><div className="flex flex-col gap-2.5 p-5"><span className="h-2.5 w-2/5 rounded-pill bg-background-active" /><span className="h-2.5 w-4/5 rounded-pill bg-background-active" /><span className="h-2.5 w-3/5 rounded-pill bg-background-active" /></div></div>,
  reveal: () => <div className="grid grid-cols-3 gap-3">{['opacity-30', 'opacity-60', 'opacity-100'].map(opacity => <div key={opacity} className={`h-20 rounded-card border border-border bg-background-raised shadow-card ${opacity}`} />)}</div>,
};
