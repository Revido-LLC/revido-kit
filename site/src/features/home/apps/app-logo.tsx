import type {LucideIcon} from 'lucide-react';
import {Icon} from '@revido/kit';

/** The name of a sample app at the top of its navigation. */
export function AppLogo({icon, name}: {icon: LucideIcon; name: string}) {
  return <span className="flex min-w-0 flex-1 items-center gap-2">
    <span className="grid size-(--size-step-6) shrink-0 place-items-center rounded-control bg-primary text-primary-foreground"><Icon as={icon} size="sm" tone="inherit" /></span>
    <span className="truncate text-body font-semibold text-foreground">{name}</span>
  </span>;
}
