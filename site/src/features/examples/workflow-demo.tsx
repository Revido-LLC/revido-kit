'use client';

import {Suspense, useEffect, type ComponentType} from 'react';
import {lazyPart} from '../loading/lazy-part';
import type {AppProps} from './apps/shared';
import type {WorkflowSlug} from './workflow-examples';

// Each app loads on its own, so a page pays only for the one it shows.
const APPS: Record<WorkflowSlug, ComponentType<AppProps>> = {
  projects: lazyPart(() => import('./apps/projects/app').then(part => part.ProjectsApp)),
  delivery: lazyPart(() => import('./apps/delivery/app').then(part => part.DeliveryApp)),
  inbox: lazyPart(() => import('./apps/inbox/app').then(part => part.InboxApp)),
  clinic: lazyPart(() => import('./apps/clinic/app').then(part => part.ClinicApp)),
  'invoice-review': lazyPart(() => import('./apps/invoice-review/app').then(part => part.InvoiceReviewApp)),
  settings: lazyPart(() => import('./apps/settings/app').then(part => part.SettingsApp)),
  finance: lazyPart(() => import('./apps/finance/app').then(part => part.FinanceApp)),
  'event-explorer': lazyPart(() => import('./apps/event-explorer/app').then(part => part.EventExplorerApp)),
  'monitor-settings': lazyPart(() => import('./apps/monitor-settings/app').then(part => part.MonitorSettingsApp)),
  support: lazyPart(() => import('./apps/support/app').then(part => part.SupportApp)),
};

function Ready({onReady}: {onReady?: () => void}) {
  useEffect(() => onReady?.(), [onReady]);
  return null;
}

/** One of the sample apps. It fills `--screen-height`, or the window. `onReady` is called once the app reacts to people. */
export function WorkflowDemo({workflow, onReady, ...state}: {workflow: WorkflowSlug; onReady?: () => void} & AppProps) {
  const App = APPS[workflow];
  return <Suspense fallback={null}><App {...state} /><Ready onReady={onReady} /></Suspense>;
}
