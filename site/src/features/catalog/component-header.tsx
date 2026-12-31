import type {ReactNode} from 'react';
import {Breadcrumbs, Icon, Link, PageHeader, Status, defineStatuses} from '@revido/kit';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {JOBS} from './component-jobs';
import {RegistryText} from './registry-text';
import type {IndexComponent} from './index-model';

const componentStatuses = defineStatuses({stable: {label: 'Stable', tone: 'success'}, beta: {label: 'Beta', tone: 'warning'}});
const navLink = 'group inline-flex items-center gap-1.5 rounded-control border border-border bg-background-raised px-3 py-1.5 text-xs font-medium text-foreground-secondary transition-[color,border-color,box-shadow] duration-(--duration-fast) ease-standard hover:border-primary hover:text-foreground hover:shadow-control-hover focus-visible:ring-3 focus-visible:ring-primary/30 active:shadow-control-active motion-reduce:transition-none';
const navIcon = 'transition-transform duration-(--duration-fast) ease-standard motion-reduce:transition-none';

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
        description={<RegistryText>{component.description}</RegistryText>}
        accessory={<Status of={componentStatuses} value={component.status} />}
      >
        {actions}
      </PageHeader>
      {(prev || next) && (
        <nav aria-label="Previous and next component" className="component-header-nav">
          {prev && <Link variant="subtle" underline={false} href={`/components/${prev.slug}`} aria-label={`Previous: ${prev.component}`} className={navLink}><Icon as={ArrowLeft} size="sm" className={`${navIcon} group-hover:-translate-x-0.5`} /> {prev.component}</Link>}
          {next && <Link variant="subtle" underline={false} href={`/components/${next.slug}`} aria-label={`Next: ${next.component}`} className={navLink}>{next.component} <Icon as={ArrowRight} size="sm" className={`${navIcon} group-hover:translate-x-0.5`} /></Link>}
        </nav>
      )}
    </header>
  );
}
