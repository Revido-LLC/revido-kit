'use client';
import {useState, type ReactNode} from 'react';
import {Button} from '@revido/kit';

const SHOWN = 5;

/** A list that shows its first items, and the others on request. One item too many is shown rather than hidden behind a button. */
export function LongList({items, label}: {items: readonly ReactNode[]; label: string}) {
  const [isOpen, setOpen] = useState(false);
  const isLong = items.length > SHOWN + 1;
  return <>
    <ul>{items.map((item, index) => <li key={index} hidden={isLong && !isOpen && index >= SHOWN}>{item}</li>)}</ul>
    {isLong ? <div><Button variant="ghost" size="sm" aria-expanded={isOpen} aria-label={isOpen ? `Show fewer: ${label}` : `Show ${items.length - SHOWN} more: ${label}`} onPress={() => setOpen(value => !value)}>{isOpen ? 'Show fewer' : `Show ${items.length - SHOWN} more`}</Button></div> : null}
  </>;
}
