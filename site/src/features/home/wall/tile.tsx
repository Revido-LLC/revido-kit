'use client';

import {useSyncExternalStore, type ReactNode} from 'react';
import {Link} from '@revido/kit';
import {Turn} from '../../loading/near-part';
import styles from './wall.module.css';

/** The same width as in the stylesheet, where the wall is one column. */
const PHONE = '(max-width: 699px)';
const onPhone = (changed: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};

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
  // A phone does no work for what it does not show.
  const isLeftOut = useSyncExternalStore(onPhone, () => Boolean(desktop) && window.matchMedia(PHONE).matches, () => false);
  return <div role="group" aria-label={label} className={styles.tile} data-grows={grows || undefined} data-desktop={desktop || undefined} data-tile={parts[0]![1]}>
    <Turn name={label} className={styles.body}>{isLeftOut ? null : children}</Turn>
    <p className={styles.parts}>{parts.map(([name, slug]) => <Link key={slug} variant="subtle" underline={false} href={`/components/${slug}`}>{name}</Link>)}</p>
  </div>;
}
