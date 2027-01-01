'use client';

import type {ReactNode} from 'react';
import type {LucideIcon} from 'lucide-react';
import {EmptyState, Icon} from '@revido/kit';
import {CloudOff} from 'lucide-react';

/** What the app knows about its data. Pass the state of your own query here. */
export type ScreenStatus = 'ready' | 'loading' | 'empty' | 'error';
export interface AppProps {status?: ScreenStatus; onRetry?: () => void}

/** Fills the window. Set `--screen-height` on a parent to show the app in less room. */
export function Screen({children}: {children: ReactNode}) {
  return <div className="flex h-(--screen-height,100dvh) min-w-0 overflow-hidden bg-background text-body text-foreground">{children}</div>;
}

/** The name of the app at the top of its navigation. */
export function AppLogo({icon, name}: {icon: LucideIcon; name: string}) {
  return <span className="flex min-w-0 flex-1 items-center gap-2">
    <span className="grid size-(--size-step-6) shrink-0 place-items-center rounded-control bg-primary text-primary-foreground"><Icon as={icon} size="sm" tone="inherit" /></span>
    <span className="truncate text-body font-semibold text-foreground">{name}</span>
  </span>;
}

/** The data did not arrive: say so, and let people try again. */
export function LoadError({what, onRetry}: {what: string; onRetry?: () => void}) {
  return <div role="alert" className="flex flex-1 flex-col items-center justify-center">
    <EmptyState headingLevel={2} icon={CloudOff} title={`${what} did not load`} description="Check your connection. Nothing you saved is lost." actionLabel="Try again" actionVariant="outline" onAction={() => onRetry?.()} />
  </div>;
}
