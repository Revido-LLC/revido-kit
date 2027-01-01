import type {ReactNode} from 'react';
import {OptionItemContent, type OptionItemContentProps} from '@revido/kit';

/**
 * A layer as it looks when it is open. A real one would take the focus and lock the page, so the gallery shows the
 * same Kit parts on the same surface, standing still.
 */
export function Layer({kind = 'popover', children}: {kind?: 'popover' | 'dialog'; children: ReactNode}) {
  return <div className={kind === 'dialog'
    ? 'flex w-full flex-col overflow-hidden rounded-dialog border border-border bg-popover text-body text-popover-foreground shadow-dialog'
    : 'flex w-full flex-col overflow-hidden rounded-control border border-border bg-popover text-body text-popover-foreground shadow-popover'}>{children}</div>;
}

export function LayerRows({children}: {children: ReactNode}) {
  return <div className="flex flex-col p-1">{children}</div>;
}

export function LayerRow({isActive, ...option}: OptionItemContentProps & {isActive?: boolean}) {
  return <div className={`flex min-h-control-compact items-center rounded-sm px-2 py-1 ${isActive ? 'bg-background-hover' : ''}`}><OptionItemContent {...option} /></div>;
}

export function LayerLabel({children}: {children: ReactNode}) {
  return <p className="px-2 pt-1.5 pb-1 text-2xs font-medium text-foreground-tertiary">{children}</p>;
}

/** The page behind a layer at its edge: quiet rows, half covered. */
export function PageBehind({children, side = 'end'}: {children: ReactNode; side?: 'end' | 'bottom'}) {
  return <div className="grid h-full w-full grid-cols-1 grid-rows-1 bg-background">
    <div className="col-start-1 row-start-1 flex flex-col gap-4 p-5">
      {['w-2/5', 'w-4/5', 'w-3/5', 'w-4/5', 'w-1/2', 'w-3/4', 'w-3/5', 'w-4/5'].map((width, index) => <span key={index} className={`h-2.5 rounded-pill bg-background-active ${width}`} />)}
    </div>
    <div className={`relative col-start-1 row-start-1 flex min-h-0 bg-overlay/50 p-3 ${side === 'end' ? 'justify-end ps-12' : 'items-end'}`}>{children}</div>
  </div>;
}
