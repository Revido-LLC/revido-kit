'use client';

import {Suspense, useEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode} from 'react';
import {Link, Skeleton} from '@revido/kit';
import styles from './wall.module.css';

/** Height of a tile in px before it has loaded: on a phone, in two columns, in four and in five. */
export type Room = readonly [phone: number, two: number, four: number, five: number];

export interface TileProps {
  /** What the tile shows, for people who cannot see it. */
  label: string;
  /** Components in it, with the address of their page. */
  parts: ReadonlyArray<readonly [name: string, slug: string]>;
  children: ReactNode;
  /** Takes the height that is left, so the columns end on one line. */
  grows?: boolean;
  /** Left out on a phone, where the wall is one column. */
  desktop?: boolean;
}

export function Tile({label, parts, children, grows, desktop}: TileProps) {
  return <div role="group" aria-label={label} className={styles.tile} data-grows={grows || undefined} data-desktop={desktop || undefined} data-tile={parts[0]![1]}>
    <div className={styles.body}>{children}</div>
    <p className={styles.parts}>{parts.map(([name, slug]) => <Link key={slug} variant="subtle" underline={false} href={`/components/${slug}`}>{name}</Link>)}</p>
  </div>;
}

/** Loads a heavy tile shortly before it comes into view. Its room is kept, so the page does not move. */
export function Later({tile: Content, room}: {tile: ComponentType; room: Room}) {
  const box = useRef<HTMLDivElement>(null);
  const [isNear, setNear] = useState(false);
  useEffect(() => {
    if (isNear || !box.current) return;
    const watch = new IntersectionObserver(entries => {if (entries.some(entry => entry.isIntersecting)) setNear(true);}, {rootMargin: '1000px 0px'});
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [isNear]);
  const [phone, two, four, five] = room;
  const empty = <div ref={box} className={styles.room} style={{'--room-phone': `${phone}px`, '--room-two': `${two}px`, '--room-four': `${four}px`, '--room-five': `${five}px`} as CSSProperties}><Skeleton className="size-full" /></div>;
  return isNear ? <Suspense fallback={empty}><Content /></Suspense> : empty;
}
