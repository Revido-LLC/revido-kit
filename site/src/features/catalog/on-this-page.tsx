'use client';
import {useEffect, useState} from 'react';
import {Link} from '@revido/kit';

export interface PageSection {id: string; label: string; items?: readonly {id: string; label: string}[]}

/** The sections of a page as links. The one being read is marked, and its own parts open under it. */
export function OnThisPage({sections}: {sections: readonly PageSection[]}) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const ids = sections.flatMap(section => [section.id, ...(section.items ?? []).map(item => item.id)]);
    let frame = 0;
    const measure = () => {
      frame = 0;
      // What stands at the top quarter of the window is being read; at the end of the page that is the last section.
      const line = window.innerHeight / 4;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = ids.filter(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setCurrent((atEnd && window.scrollY > 0 ? ids.at(-1) : passed.at(-1)) ?? null);
    };
    const schedule = () => { frame ||= requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [sections]);
  const link = (id: string, label: string) => <Link variant="subtle" underline={false} href={`#${id}`} aria-current={current === id ? 'location' : undefined}>{label}</Link>;
  return <nav aria-label="On this page" className="on-this-page">
    <h2>On this page</h2>
    <ul>
      {sections.map(section => {
        const isOpen = current === section.id || section.items?.some(item => item.id === current);
        return <li key={section.id} data-open={isOpen || undefined}>
          {link(section.id, section.label)}
          {section.items?.length ? <ul>{section.items.map(item => <li key={item.id}>{link(item.id, item.label)}</li>)}</ul> : null}
        </li>;
      })}
    </ul>
  </nav>;
}
