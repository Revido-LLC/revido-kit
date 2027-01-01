'use client';

import {lazy, Suspense, useEffect, type ComponentType} from 'react';
import type {AppProps} from './apps/shared';
import type {WorkflowSlug} from './workflow-examples';

// Each app loads on its own, so a page pays only for the one it shows.
const APPS: Record<WorkflowSlug, ComponentType<AppProps>> = {
  projects: lazy(() => import('./apps/projects/app').then(({ProjectsApp}) => ({default: ProjectsApp}))),
  delivery: lazy(() => import('./apps/delivery/app').then(({DeliveryApp}) => ({default: DeliveryApp}))),
  inbox: lazy(() => import('./apps/inbox/app').then(({InboxApp}) => ({default: InboxApp}))),
  clinic: lazy(() => import('./apps/clinic/app').then(({ClinicApp}) => ({default: ClinicApp}))),
  'invoice-review': lazy(() => import('./apps/invoice-review/app').then(({InvoiceReviewApp}) => ({default: InvoiceReviewApp}))),
  settings: lazy(() => import('./apps/settings/app').then(({SettingsApp}) => ({default: SettingsApp}))),
  finance: lazy(() => import('./apps/finance/app').then(({FinanceApp}) => ({default: FinanceApp}))),
  'event-explorer': lazy(() => import('./apps/event-explorer/app').then(({EventExplorerApp}) => ({default: EventExplorerApp}))),
  'monitor-settings': lazy(() => import('./apps/monitor-settings/app').then(({MonitorSettingsApp}) => ({default: MonitorSettingsApp}))),
  support: lazy(() => import('./apps/support/app').then(({SupportApp}) => ({default: SupportApp}))),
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
