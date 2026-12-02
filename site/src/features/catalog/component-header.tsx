import type {ReactNode} from 'react';
import {Badge, Breadcrumbs, Icon, Link, PageHeader} from '@revido/kit';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {categoryLabel, type BrowseComponent} from './browse';
import {categoryIndexHref} from './component-jobs';

/** Breadcrumb, title with status, description, and previous/next within the category. */
export function ComponentHeader({component, prev, next, actions}: {component: BrowseComponent; prev: BrowseComponent | null; next: BrowseComponent | null; actions?: ReactNode}) {
  return (
    <header data-component-header className="component-header">
      <Breadcrumbs items={[
        {label: 'Components', href: '/components'},
        {label: categoryLabel(component.category), href: categoryIndexHref(component.category)},
        {label: component.component},
      ]} />
      <PageHeader
        className="component-header-title"
        title={component.component}
        description={component.description}
        accessory={<Badge tone={component.status === 'stable' ? 'success' : 'warning'}>{component.status}</Badge>}
      >
        {actions}
      </PageHeader>
      {(prev || next) && (
        <nav aria-label="Previous and next component" className="component-header-nav">
          {prev && <Link variant="subtle" href={`/components/${prev.slug}`} aria-label={`Previous: ${prev.component}`}><Icon as={ArrowLeft} size="sm" /> {prev.component}</Link>}
          {next && <Link variant="subtle" href={`/components/${next.slug}`} aria-label={`Next: ${next.component}`}>{next.component} <Icon as={ArrowRight} size="sm" /></Link>}
        </nav>
      )}
    </header>
  );
}
