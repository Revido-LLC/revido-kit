'use client';

import {useEffect, useMemo, useState} from 'react';
import {Link, SearchField} from '@revido/kit';
import {RegistryText} from '../catalog/registry-text';
import {searchComponents, type SearchComponent} from '../catalog/search';
import {loadSearchComponents} from '../catalog/search-components';
import {PAGE_BUILDER} from '../seo/site';
import {closeNames} from './close-names';
import styles from './find-page.module.css';

interface Target {href: string; title: string; text: string}

const PAGES: readonly (SearchComponent & {href: string})[] = [
  {slug: 'docs', component: 'Quickstart', category: 'page', href: '/docs', description: 'Install the Kit and build a first screen.'},
  {slug: 'components', component: 'Components', category: 'page', href: '/components', description: 'Every component, with live previews.'},
  {slug: 'examples', component: 'Examples', category: 'page', href: '/examples', description: 'Whole pages that you can use and copy.'},
  {slug: 'colors', component: 'Colors', category: 'page', href: '/colors', description: 'Every shade the Kit makes from your colors.'},
  {slug: 'playground', component: 'Theme editor', category: 'page', href: '/playground', description: 'Change colors, corners, depth and font.'},
  {slug: 'build', component: PAGE_BUILDER.title, category: 'page', href: '/build', description: PAGE_BUILDER.description},
];
const LIMIT = 8;
const target = (entry: SearchComponent & {href?: string}): Target => ({href: entry.href ?? `/components/${entry.slug}`, title: entry.component, text: entry.description});

function Targets({title, items}: {title: string; items: readonly Target[]}) {
  return <section className={styles.group}>
    <h2>{title}</h2>
    <ul>{items.map(({href, title: name, text}) => <li key={href}>
      <Link href={href} underline={false}>{name}</Link>
      <p><RegistryText links={false}>{text}</RegistryText></p>
    </li>)}</ul>
  </section>;
}

/** The way back from a wrong address: what it may have meant, a search, and the main pages. */
export function FindPage() {
  const [query, setQuery] = useState('');
  const [close, setClose] = useState<readonly Target[]>([]);
  // Next puts this page in the data of every page, so the list of components comes on its own. Without it the pages are there.
  const [components, setComponents] = useState<readonly SearchComponent[]>([]);
  useEffect(() => {
    let isOn = true;
    loadSearchComponents().then(list => {if (isOn) setComponents(list);}, () => undefined);
    return () => {isOn = false;};
  }, []);
  const all = useMemo((): readonly (SearchComponent & {href?: string})[] => [...PAGES, ...components], [components]);
  // The address is only known in the browser: one file answers every wrong one.
  useEffect(() => setClose(closeNames(location.pathname, all).map(target)), [all]);
  const found = query.trim() ? searchComponents(query, all) : undefined;
  return <div className={styles.find}>
    <div className={styles.search}><SearchField size="lg" aria-label="Search pages and components" placeholder="Search pages and components" value={query} onChange={setQuery} /></div>
    <p role="status" className="sr-only">{found ? `${found.length} found` : ''}</p>
    {found?.length === 0 && <p className={styles.none}>Nothing found for “{query.trim()}”. Try another word, or one of the pages below.</p>}
    {found?.length ? <Targets title="Found" items={found.slice(0, LIMIT).map(target)} /> : <>
      {close.length > 0 && !found && <Targets title="Did you mean" items={close} />}
      <Targets title="Main pages" items={PAGES.map(target)} />
    </>}
  </div>;
}
