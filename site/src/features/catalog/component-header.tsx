import {Fragment, type CSSProperties, type ReactNode} from 'react';
import {Breadcrumbs, Icon, Link, Status, defineStatuses} from '@revido/kit';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {JOBS} from './component-jobs';
import {RegistryText} from './registry-text';
import type {IndexComponent} from './index-model';

const componentStatuses = defineStatuses({stable: {label: 'Stable', tone: 'success'}, beta: {label: 'Beta', tone: 'warning'}});

/** Breadcrumb through the component's job (and its parent, for a part), the name with its status, and one short sentence on what it is for. */
export function ComponentHeader({component, line, actions}: {component: IndexComponent; line: string; actions?: ReactNode}) {
  const job = JOBS.find(candidate => candidate.id === component.job);
  return <header data-component-header className="component-header">
    {/* Where the whole trail does not fit, the Kit puts its start in a menu instead of cutting every name. */}
    <div data-breadcrumb-fit className="component-trail"><Breadcrumbs items={[
      {label: 'Components', href: '/components'},
      ...(job ? [{label: job.label, href: `/components?job=${job.id}`}] : []),
      ...(component.parent ? [{label: component.parent.name, href: `/components/${component.parent.slug}`}] : []),
      {label: component.component},
    ]} /></div>
    <div className="component-header-main">
      <div className="component-header-words">
        <div className="component-header-title"><h1 style={{'--letters': component.component.length} as CSSProperties}>{component.component}</h1><Status of={componentStatuses} value={component.status} /></div>
        <p><RegistryText>{line}</RegistryText></p>
      </div>
      {actions}
    </div>
  </header>;
}

/** A long name breaks between its words, ChatReply/Preview, and not inside one. */
function ComponentName({name}: {name: string}) {
  return name.split(/(?<=[a-z\d])(?=[A-Z])/).map((word, index) => <Fragment key={index}>{index ? <wbr /> : null}{word}</Fragment>);
}

/** The components before and after this one in its job, at the end of the page. */
export function ComponentPager({prev, next}: {prev: IndexComponent | null; next: IndexComponent | null}) {
  if (!prev && !next) return null;
  return <nav aria-label="Previous and next component" className="component-pager">
    {prev ? <Link variant="subtle" underline={false} href={`/components/${prev.slug}`} aria-label={`Previous: ${prev.component}`}><span><Icon as={ArrowLeft} className="rtl:-scale-x-100" /> Previous</span><strong><ComponentName name={prev.component} /></strong></Link> : null}
    {next ? <Link variant="subtle" underline={false} href={`/components/${next.slug}`} aria-label={`Next: ${next.component}`} data-next=""><span>Next <Icon as={ArrowRight} className="rtl:-scale-x-100" /></span><strong><ComponentName name={next.component} /></strong></Link> : null}
  </nav>;
}
