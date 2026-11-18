import type {ReactNode} from 'react';
import {Badge, Breadcrumbs, Icon, Link} from '@revido-llc/kit';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {categoryLabel, type BrowseComponent} from './browse';

/** Breadcrumb, title with status, description, and previous/next within the category. */
export function ComponentHeader({component, prev, next, actions}: {component: BrowseComponent; prev: BrowseComponent | null; next: BrowseComponent | null; actions?: ReactNode}) {
  return (
    <header data-component-header className="component-header">
      <Breadcrumbs items={[
        {label: 'Components', href: '/components'},
        {label: categoryLabel(component.category), href: `/components#category-${component.category}`},
        {label: component.component},
      ]} />
      <div className="component-header-row">
        <div className="component-header-title">
          <h1>{component.component}</h1>
          <Badge tone={component.status === 'stable' ? 'success' : 'warning'}>{component.status}</Badge>
        </div>
        {actions}
      </div>
      <p>{component.description}</p>
      {(prev || next) && (
        <nav aria-label="Previous and next component" className="component-header-nav">
          {prev && <Link variant="subtle" href={`/components/${prev.slug}`} aria-label={`Previous: ${prev.component}`}><Icon as={ArrowLeft} size="sm" /> {prev.component}</Link>}
          {next && <Link variant="subtle" href={`/components/${next.slug}`} aria-label={`Next: ${next.component}`}>{next.component} <Icon as={ArrowRight} size="sm" /></Link>}
        </nav>
      )}
    </header>
  );
}
