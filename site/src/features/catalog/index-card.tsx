import {Badge, Card, Link} from '@revido/kit';
import {exampleLabel} from './browse';
import {ComponentThumbnail} from './component-thumbnail';
import {RegistryText} from './registry-text';
import type {IndexComponent} from './index-model';

const partLabel = (count: number) => `+${count} ${count === 1 ? 'part' : 'parts'}`;

/**
 * One component on the index: its live preview, name, the one-line reason to use it, and a quiet meta line. The whole
 * card is the link. A part of another component has no preview of its own, so it gets no stage, only its parent's name.
 */
export function IndexCard({component, size = 'standard'}: {component: IndexComponent; size?: 'standard' | 'large'}) {
  return (
    <Card variant="interactive" className="components-card" data-size={size === 'large' ? 'large' : undefined}>
      {component.isPart ? null : <ComponentThumbnail slug={component.slug} fallback={component.description} maxScale={size === 'large' ? 1 : undefined} previewPolicy={component.previewPolicy} />}
      <div className="components-card-body">
        <Link variant="subtle" href={`/components/${component.slug}`} className="components-card-link">
          <strong>{component.component}</strong>
          {component.parent ? <span className="components-card-part">Part of {component.parent.name}</span> : null}
          <span className="components-card-use"><RegistryText links={false}>{component.useWhen}</RegistryText></span>
          <span className="components-card-meta">
            {component.status === 'beta' ? <Badge tone="warning">Beta</Badge> : null}
            <span>{exampleLabel(component.exampleCount)}</span>
            {component.parts.length > 0 ? <span>{partLabel(component.parts.length)}</span> : null}
          </span>
        </Link>
      </div>
    </Card>
  );
}
