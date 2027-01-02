'use client';
import {memo, startTransition, Suspense, useEffect, useId, useMemo, useState} from 'react';
import {Button, Icon, Link} from '@revido/kit';
import {ArrowUpRight, CodeXml} from 'lucide-react';
import {AddressPreview} from '../examples/address-preview';
import {CodeBlock, CopyCode} from './code-block';
import {anchor, splitSentence, withImports, type ImportPaths} from './component-doc-helpers';
import {wrapLongElements} from './highlight';
import {LiveExample as Live} from './live-example';
import {pairExamples, type LiveExample, type PairedExample, type RegistryExample} from './pair-examples';
import {actsOnMountPreview, type PreviewPolicy} from './preview-policy';
import {RegistryText} from './registry-text';
import {isDrawnOnly} from './stage-pictures';
import {SITE_EXAMPLES} from './site-examples';
import {lazyPart} from '../loading/lazy-part';
import {useLiveModule} from './use-live-module';

export interface ExampleItem extends RegistryExample {
  /** A page that shows only this example, at the full width of the window. */
  fullPage?: string;
  /** Has nothing live to wait for: its code shows from the start. */
  isCodeOnly?: boolean;
  /** Small enough to stand beside its neighbour. */
  isHalf?: boolean;
}

const VideoPreview = lazyPart(() => import('../examples/video-preview').then(part => part.VideoPreview));

/** What draws the examples this site adds (site-examples.ts), and the ones it draws in its own way. */
const SITE_LIVE: Record<string, LiveExample> = {
  'address-fields': {name: SITE_EXAMPLES['address-fields']!.name, render: () => <AddressPreview />},
  // The Kit's own one also asks Loom for a video that does not exist.
  editor: {name: 'Video embeds and upload', render: () => <Suspense fallback={null}><VideoPreview /></Suspense>},
};

/** Drawn once: a page can have twenty of these, and each new one would draw all others again. */
const ExampleBlock = memo(function ExampleBlock({example, loading, onRetry, onDemand, code}: {example: PairedExample & ExampleItem; loading: boolean; onRetry?: () => void; onDemand: boolean; code: string}) {
  const [isOpen, setOpen] = useState(false);
  const panel = useId();
  const {first, rest} = splitSentence(example.description ?? '');
  // Without something live to look at, the code is the example.
  const isCodeOnly = example.isCodeOnly || (!loading && !onRetry && !example.render);
  const showsCode = isOpen || isCodeOnly;
  return <section id={anchor(example.name)} data-example-block data-example-loading={loading && !isCodeOnly ? '' : undefined} aria-label={example.name} data-half={example.isHalf || undefined} className="example-block">
    <div className="example-block-head">
      <h3>{example.name}</h3>
      {first ? <p><RegistryText>{first}</RegistryText></p> : null}
    </div>
    <div className="example-tray">
      {isCodeOnly ? null : <Live label={`${example.name} preview`} under={3} loading={loading} onRetry={example.render ? undefined : onRetry} render={example.render} onDemand={onDemand} />}
      <div className="example-bar">
        {isCodeOnly ? <span className="example-bar-label">Code</span> : <Button variant="ghost" size="sm" aria-expanded={isOpen} aria-controls={isOpen ? panel : undefined} onPress={() => setOpen(value => !value)}><Icon as={CodeXml} />{isOpen ? 'Hide code' : 'Show code'}</Button>}
        {example.fullPage ? <Link href={example.fullPage} variant="subtle">Full page <Icon as={ArrowUpRight} size="xs" /></Link> : null}
        <span className="example-bar-end"><CopyCode code={code} /></span>
      </div>
      {showsCode ? <div id={panel} className="example-code">
        {rest ? <p className="example-more"><RegistryText>{rest}</RegistryText></p> : null}
        <CodeBlock label={`${example.name} code`}>{code}</CodeBlock>
      </div> : null}
    </div>
  </section>;
});

/** Examples one after the other: a title, a sentence, the live thing, and its code that opens in place. */
export function ExampleBlocks({slug, parentSlug, previewPolicy, examples, importLine, importPaths}: {
  slug: string;
  /** The component a part belongs to, so its page can borrow the live examples. */
  parentSlug?: string;
  previewPolicy?: PreviewPolicy;
  examples: readonly ExampleItem[];
  importLine: string;
  importPaths: ImportPaths;
}) {
  const {live, hasFailed, retry} = useLiveModule(slug, parentSlug);
  const paired = useMemo(() => {
    const own = SITE_LIVE[slug];
    return pairExamples(examples, [...(own ? [own] : []), ...(isDrawnOnly(slug) ? [] : live?.examples ?? [])]) as (PairedExample & ExampleItem)[];
  }, [slug, examples, live]);
  // One more example each time the browser has a moment, so a page with twenty editors can be scrolled from the start.
  const [drawn, setDrawn] = useState(0);
  useEffect(() => setDrawn(0), [slug]);
  useEffect(() => {
    if (!live || drawn >= examples.length) return;
    const next = () => startTransition(() => setDrawn(count => count + 1));
    if (typeof requestIdleCallback === 'undefined') {
      const timer = setTimeout(next, 30);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(next, {timeout: 400});
    return () => cancelIdleCallback(idle);
  }, [live, drawn, examples.length]);
  const onDemand = actsOnMountPreview(slug, previewPolicy);
  return <div className="example-list">{paired.map((example, index) => <ExampleBlock key={example.name} example={example} loading={!hasFailed && (!live || index >= drawn)} onRetry={hasFailed && !isDrawnOnly(slug) ? retry : undefined} onDemand={onDemand} code={withImports(wrapLongElements(example.code), importPaths, importLine)} />)}</div>;
}
