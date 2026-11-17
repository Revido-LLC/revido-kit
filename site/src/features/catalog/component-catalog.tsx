'use client';
import { useState } from 'react';
import {Button, Card, Icon, InlineStatus, Link, SearchField} from '@revido-llc/kit';
import {ArrowUpRight} from 'lucide-react';
import type { SearchComponent } from './search';
import { searchComponents } from './search';

export function ComponentCatalog({components}:{components: SearchComponent[]}) {
  const [query, setQuery] = useState('');
  const results = searchComponents(query, components);
  return <>
    <div className="catalog-search">
      <SearchField className="catalog-field" label="Search components" value={query} onChange={setQuery} placeholder="Search by name, category, or purpose" />
      <InlineStatus tone="neutral" role="status" aria-live="polite">{results.length} {results.length === 1 ? 'component' : 'components'}</InlineStatus>
    </div>
    {results.length ? <div className="component-grid">{results.map(component=><Card variant="interactive" padding="lg" className="component-card" key={component.slug}><Link href={`/components/${component.slug}`} className="component-card-link"><span>{component.category}</span><h2>{component.component}</h2><p>{component.description}</p><strong>Explore component <Icon as={ArrowUpRight} size="xs" /></strong></Link></Card>)}</div> : <div className="catalog-empty"><p>No components found.</p><Button variant="outline" onPress={() => setQuery('')}>Clear search</Button></div>}
  </>;
}
