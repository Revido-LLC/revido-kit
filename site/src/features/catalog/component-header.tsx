import type {ReactNode} from 'react';
import {Badge, Breadcrumbs, Icon, Link, PageHeader} from '@revido/kit';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {JOBS} from './component-jobs';
import type {IndexComponent} from './index-model';

/** Breadcrumb through the component's job (and its parent, for a part), title with status, description, and previous/next within the job. */
export function ComponentHeader({component, prev, next, actions}: {component: IndexComponent; prev: IndexComponent | null; next: IndexComponent | null; actions?: ReactNode}) {
  const job = JOBS.find(candidate => candidate.id === component.job);
  return (
    <header data-component-header className="component-header">
      <Breadcrumbs items={[
        {label: 'Components', href: '/components'},
        ...(job ? [{label: job.label, href: `/components?job=${job.id}`}] : []),
        ...(component.parent ? [{label: component.parent.name, href: `/components/${component.parent.slug}`}] : []),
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
