'use client';

import {useRef, type KeyboardEvent, type ReactNode} from 'react';
import {FieldLabel} from '@revido/kit';
import styles from './editor.module.css';

export interface Tile {id: string; label: string; picture: ReactNode}

/** A few choices as small pictures. Arrow keys move and choose, as in any radio group. */
export function TileGroup({label, tiles, value, onChange, hint, shape = 'tile', action, after, hideLabel = false}: {label: string; tiles: readonly Tile[]; value: string | undefined; onChange: (id: string) => void; hint?: string; /** `dot` leaves out the names on screen; `big-dot` is for a page, where there is room for a finger. */ shape?: 'tile' | 'dot' | 'big-dot'; action?: ReactNode; /** On the same line as the choices. */ after?: ReactNode; /** Only for screen readers, when the field above says it. */ hideLabel?: boolean}) {
  const group = useRef<HTMLDivElement>(null);
  const at = tiles.findIndex(tile => tile.id === value);
  const move = (event: KeyboardEvent, index: number) => {
    const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[event.key];
    const next = step ? (index + step + tiles.length) % tiles.length : event.key === ' ' || event.key === 'Enter' ? index : undefined;
    if (next === undefined) return;
    event.preventDefault();
    onChange(tiles[next]!.id);
    group.current?.querySelectorAll<HTMLElement>('[role=radio]')[next]?.focus();
  };
  return <div className={styles.field}>
    {!hideLabel && <div className={styles.fieldHead}><FieldLabel elementType="span">{label}</FieldLabel>{hint && <span className={styles.hint}>{hint}</span>}{action}</div>}
    <div className={styles.choices}>
    <div ref={group} role="radiogroup" aria-label={label} className={shape === 'tile' ? styles.tiles : shape === 'dot' ? styles.dots : styles.bigDots}>
      {tiles.map((tile, index) => <div key={tile.id} role="radio" aria-checked={index === at} aria-label={tile.label} tabIndex={index === Math.max(at, 0) ? 0 : -1}
        className={shape === 'tile' ? styles.tile : styles.dot} onClick={() => onChange(tile.id)} onKeyDown={event => move(event, index)}>
        <span className={styles.picture}>{tile.picture}</span>
        {shape === 'tile' && <span className={styles.tileName}>{tile.label}</span>}
      </div>)}
    </div>
    {after}
    </div>
  </div>;
}
