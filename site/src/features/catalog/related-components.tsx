import type {CSSProperties} from 'react';
import {Link} from '@revido/kit';
import {ComponentThumbnail} from './component-thumbnail';
import {sharedHeight, tileOf} from './gallery-layout';
import type {JobId} from './component-jobs';
import type {PreviewPolicy} from './preview-policy';
import {RegistryText} from './registry-text';

export interface RelatedComponent {slug: string; name: string; summary: string; hasPreview: boolean; previewPolicy?: PreviewPolicy; job?: JobId; isPart: boolean}

const TILES = 4;

/** The components people look at next: those with a preview as live tiles, any others as links. The whole tile is the link. */
export function RelatedComponents({components}: {components: readonly RelatedComponent[]}) {
  const tiles = components.filter(item => item.hasPreview).slice(0, TILES);
  const others = components.filter(item => !tiles.includes(item));
  return <>
    {tiles.length > 0 ? <ul className="related-tiles" style={{'--row-height': `${sharedHeight(tiles.map(item => item.slug))}px`} as CSSProperties}>{tiles.map(item => {
      const {width, crop, onPhone} = tileOf(item);
      return <li key={item.slug} data-on-phone={onPhone} style={{'--own-height': `${sharedHeight([item.slug])}px`} as CSSProperties}>
      <ComponentThumbnail slug={item.slug} job={item.job} fallback={item.summary} previewPolicy={item.previewPolicy} width={width} crop={crop} />
      <div>
        <Link variant="subtle" underline={false} href={`/components/${item.slug}`}>{item.name}</Link>
        <p><RegistryText links={false}>{item.summary}</RegistryText></p>
      </div>
    </li>;
    })}</ul> : null}
    {others.length > 0 ? <p className="related-others">{tiles.length > 0 ? 'Also: ' : ''}{others.map((item, index) => <span key={item.slug}>{index > 0 ? ', ' : ''}<Link href={`/components/${item.slug}`}>{item.name}</Link></span>)}</p> : null}
  </>;
}
