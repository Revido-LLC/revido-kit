'use client';
import { useState } from 'react';
import type { SearchComponent } from './search';
import { searchComponents } from './search';

export function ComponentCatalog({components}:{components: SearchComponent[]}) {
  const [query, setQuery] = useState('');
  const results = searchComponents(query, components);
  return <>
    <div className="catalog-search">
      <label htmlFor="component-search">Search components</label>
      <input id="component-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name, category, or purpose" />
      <p role="status" aria-live="polite">{results.length} {results.length === 1 ? 'component' : 'components'}</p>
    </div>
    {results.length ? <div className="component-grid">{results.map(component=><a className="component-card" href={`/components/${component.slug}`} key={component.slug}><span>{component.category}</span><h2>{component.component}</h2><p>{component.description}</p><strong>Explore component ↗</strong></a>)}</div> : <div className="catalog-empty"><p>No components found.</p><button type="button" onClick={() => setQuery('')}>Clear search</button></div>}
  </>;
}
