import {Fragment, type CSSProperties} from 'react';
import {Badge, Link} from '@revido/kit';
import {ComponentThumbnail} from './component-thumbnail';
import {tileOf, type Tile} from './gallery-layout';
import {RegistryText} from './registry-text';
import type {IndexComponent} from './index-model';

/** A long name in a narrow tile may break between its words: Checkbox, Indicator. */
const breakable = (name: string) => name.split(/(?<=[a-z])(?=[A-Z])/).map((word, index) => <Fragment key={index}>{index ? <wbr /> : null}{word}</Fragment>);

/**
 * One component in the gallery: the real thing on its stage, its name, and one short line. The link's hit area covers
 * the whole tile. A part lives inside another component and has nothing to show alone, so it gets words only.
 */
export function IndexCard({component, tile = tileOf(component)}: {component: IndexComponent; tile?: Tile}) {
  const {slug, job, description, previewPolicy, isPart} = component;
  return <article className="gallery-tile" data-part={isPart || undefined} data-on-phone={tile.onPhone} style={{'--span': tile.span, ...(tile.min ? {'--min': `${tile.min}px`} : {}), ...(tile.phoneHeight ? {'--phone-height': `${tile.phoneHeight}px`} : {})} as CSSProperties}>
    {isPart ? null : <ComponentThumbnail slug={slug} job={job} fallback={description} previewPolicy={previewPolicy} width={tile.width} crop={tile.crop} poster={tile.poster} />}
    <Link variant="subtle" href={`/components/${slug}`} className="gallery-link">
      <span className="gallery-name"><strong>{breakable(component.component)}</strong>{component.status === 'beta' ? <Badge size="sm" className="gallery-beta">Beta</Badge> : null}</span>
      <span className="gallery-line">{component.parent ? `Part of ${component.parent.name}` : tile.line ?? <RegistryText links={false}>{component.useWhen}</RegistryText>}</span>
    </Link>
  </article>;
}
