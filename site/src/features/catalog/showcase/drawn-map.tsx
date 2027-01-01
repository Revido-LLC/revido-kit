import type {ReactNode} from 'react';

/** Streets and water in percent of the tile, so every map tile shows the same invented town. */
const STREETS = ['M0 30 L42 22 L100 34', 'M0 68 L30 60 L66 72 L100 62', 'M18 0 L26 46 L20 100', 'M50 0 L46 40 L58 100', 'M78 0 L74 50 L84 100', 'M0 88 L48 84 L100 90'];
const LANES = ['M0 14 L100 10', 'M0 48 L100 50', 'M34 0 L38 100', 'M64 0 L62 100', 'M92 0 L90 100', 'M8 0 L10 100', 'M26 76 L70 78'];
const AREA = 'M24 26 L58 18 L76 42 L64 74 L32 70 Z';
const CORNERS = [[24, 26], [58, 18], [76, 42], [64, 74], [32, 70]] as const;
const ROUTE = [[16, 74], [30, 60], [44, 44], [60, 54], [74, 32]] as const;

/** A drawn town in the theme's colors. The Kit draws real Google maps, which need a key; a gallery cannot ask for one. */
export function DrawnMap({children, area, route}: {children?: ReactNode; area?: 'show' | 'draw'; route?: boolean}) {
  return <div className="relative h-full w-full overflow-hidden bg-background-sunken">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full" /* position-exception: the drawing under the pins */>
      <path d="M56 0 C60 20 88 18 100 26 L100 0 Z" className="fill-info-subtle" />
      <path d="M0 76 C14 70 22 82 34 84 L30 100 L0 100 Z" className="fill-success-subtle" />
      <g fill="none" className="stroke-background-raised" vectorEffect="non-scaling-stroke">
        {LANES.map(path => <path key={path} d={path} strokeWidth="5" vectorEffect="non-scaling-stroke" />)}
        {STREETS.map(path => <path key={path} d={path} strokeWidth="11" vectorEffect="non-scaling-stroke" />)}
      </g>
      {area ? <path d={AREA} className="fill-primary/15 stroke-primary" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /> : null}
      {route ? <polyline points={ROUTE.map(point => point.join(' ')).join(', ')} fill="none" className="stroke-primary" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" /> : null}
    </svg>
    {/* position-exception: handles and pins stand on a point of the map */}
    {area === 'draw' ? CORNERS.map(([x, y]) => <span key={`${x}-${y}`} className="absolute size-3.5 -translate-1/2 rounded-pill border-2 border-primary bg-background-raised" style={{insetInlineStart: `${x}%`, insetBlockStart: `${y}%`}} />) : null}
    {route ? ROUTE.map(([x, y], index) => <Pin key={x} x={x} y={y} number={index + 1} />) : null}
    {children}
  </div>;
}

export function Pin({x, y, number, label, isSelected}: {x: number; y: number; number?: number; label?: string; isSelected?: boolean}) {
  // position-exception: the tip of the pin stands on its point of the map
  return <span className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center gap-1" style={{insetInlineStart: `${x}%`, insetBlockStart: `${y}%`}}>
    {label && isSelected ? <span className="rounded-control border border-border bg-popover px-2 py-1 text-xs font-medium whitespace-nowrap text-foreground shadow-popover">{label}</span> : null}
    <span className="grid justify-items-center">
      <svg viewBox="0 0 36 44" aria-hidden="true" className={`col-start-1 row-start-1 ${isSelected ? 'h-14 w-12' : 'h-11 w-9'}`}>
        <path d="M18 43C18 43 34 29.5 34 17.5A16 16 0 1 0 2 17.5C2 29.5 18 43 18 43Z" className="fill-primary stroke-background-raised" strokeWidth={2} />
      </svg>
      <span className={`relative col-start-1 row-start-1 flex items-center justify-center text-sm font-semibold text-primary-foreground tabular-nums ${isSelected ? 'h-11' : 'h-9'}`}>{number ?? <span className="size-2 rounded-pill bg-current" />}</span>
    </span>
  </span>;
}
