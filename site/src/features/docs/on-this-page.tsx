'use client';

import {useEffect, useState} from 'react';
import {Button, Icon, Link, Menu, MenuItem, MenuTrigger} from '@revido/kit';
import {ChevronDown} from 'lucide-react';
import styles from './docs.module.css';

export interface Part {id: string; title: string}

/** The part somebody reads: the last one whose heading has passed the upper third of the window. */
function useCurrent(parts: readonly Part[]): string | undefined {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = innerHeight / 3;
      const passed = parts.filter(({id}) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setCurrent(passed.at(-1)?.id);
    };
    const later = () => {frame ||= requestAnimationFrame(measure);};
    measure();
    addEventListener('scroll', later, {passive: true});
    addEventListener('resize', later);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', later);
      removeEventListener('resize', later);
    };
  }, [parts]);
  return current;
}

/** The parts of the page: a list at the side, and a menu that stays in reach on a narrow window. */
export function OnThisPage({parts}: {parts: readonly Part[]}) {
  const current = useCurrent(parts);
  const here = parts.find(({id}) => id === current)?.title;
  return <div className={styles.contents}>
    <nav aria-label="On this page" className={styles.list}>
      <p>On this page</p>
      <ul>{parts.map(({id, title}) => <li key={id}><Link variant="subtle" underline={false} href={`#${id}`} aria-current={current === id ? 'location' : undefined}>{title}</Link></li>)}</ul>
    </nav>
    <div className={styles.jump}>
      <MenuTrigger>
        <Button variant="outline">{here ? `On this page: ${here}` : 'On this page'}<Icon as={ChevronDown} size="sm" /></Button>
        <Menu placement="bottom start" aria-label="On this page">{parts.map(({id, title}) => <MenuItem key={id} id={id} href={`#${id}`}>{title}</MenuItem>)}</Menu>
      </MenuTrigger>
    </div>
  </div>;
}
