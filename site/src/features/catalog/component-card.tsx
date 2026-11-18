import {Card, Link} from '@revido-llc/kit';
import {exampleLabel, type BrowseComponent} from './browse';
import {ComponentThumbnail} from './component-thumbnail';

/** One component on the overview: its live thumbnail, name and example count; the whole card opens it. */
export function ComponentCard({component}: {component: BrowseComponent}) {
  return (
    <Card variant="interactive" className="components-card">
      <ComponentThumbnail slug={component.slug} fallback={component.description} />
      <div className="components-card-body">
        <Link variant="subtle" href={`/components/${component.slug}`} className="components-card-link">
          <strong>{component.component}</strong>
          <span>{exampleLabel(component.exampleCount)}</span>
        </Link>
      </div>
    </Card>
  );
}
