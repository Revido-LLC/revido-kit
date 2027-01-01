'use client';

import {SegmentedControl} from '@revido/kit';
import {useManager} from './choices';
import {Code} from './code';
import {MANAGERS, type Commands} from './commands';

const OPTIONS = MANAGERS.map(manager => ({value: manager, label: manager}));

/** A command for the package manager somebody uses. One choice holds for the whole page, and for the next visit. */
export function Command({label, commands}: {label: string; commands: Commands}) {
  const [manager, setManager] = useManager();
  return <Code
    label={label}
    lang="bash"
    head={<SegmentedControl size="sm" aria-label={`Package manager for the ${label}`} value={manager} onChange={setManager} options={OPTIONS} />}
  >{commands[manager]}</Code>;
}
