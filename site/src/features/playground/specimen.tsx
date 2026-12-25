'use client';

import {memo, useEffect, useState, type ReactNode} from 'react';
import {KitProvider, KitThemeScope, Link} from '@revido/kit';
import type {KitThemeSnapshot} from '@revido/kit/tokens';
import {PreviewBoundary} from '../catalog/preview-boundary';
import {actsOnMountPreview} from '../catalog/preview-policy';
import {PreviewStage} from '../catalog/preview-stage';
import {loadPreview} from '../examples/load-preview';
import {WorkflowDemo} from '../examples/workflow-demo';
import {workflowExamples, type WorkflowSlug} from '../examples/workflow-examples';

export interface Variant {id: string; label: string; theme: KitThemeSnapshot}
interface Piece {name: string; render: () => ReactNode}
type Loaded = {pieces: Piece[]} | {problem: string};

const screenOf = (slug: string) => workflowExamples.find(example => example.slug === slug);

async function piecesOf(slug: string, examples: boolean): Promise<Piece[]> {
  const module = await loadPreview(slug);
  if (!module) return [];
  const preview = module.meta.preview;
  if (preview && !examples) return [{name: 'Preview', render: () => preview()}];
  const pieces = module.examples.map(example => ({name: example.name, render: () => example.render()}));
  return examples ? pieces : pieces.slice(0, 1);
}

/** A part such as `CardTitle` has no example of its own, so it is shown inside its parent's. */
async function load(slug: string, parent: string | undefined, examples: boolean): Promise<Loaded> {
  const screen = screenOf(slug);
  if (screen) return {pieces: [{name: screen.title, render: () => <WorkflowDemo workflow={slug as WorkflowSlug} />}]};
  if (actsOnMountPreview(slug) || (parent && actsOnMountPreview(parent))) return {problem: 'This one opens a dialog or takes focus by itself. See it on its own page.'};
  const own = await piecesOf(slug, examples);
  if (own.length > 0) return {pieces: own};
  const shared = parent ? await piecesOf(parent, examples) : [];
  return shared.length > 0 ? {pieces: shared} : {problem: 'No preview for this component.'};
}

/** One component, drawn once per theme variant from the same live example, so any difference is the theme. */
export const Specimen = memo(function Specimen({slug, name, parent, variants, examples, onSettled}: {slug: string; name: string; parent?: string; variants: readonly Variant[]; examples: boolean; onSettled: (key: string) => void}) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const key = `${slug}:${examples}`;
  useEffect(() => {
    let active = true;
    setLoaded(null);
    load(slug, parent, examples)
      .catch((): Loaded => ({problem: 'This preview could not be loaded.'}))
      .then(result => { if (active) setLoaded(result); });
    return () => { active = false; };
  }, [slug, parent, examples]);
  useEffect(() => { if (loaded) onSettled(key); }, [loaded, key, onSettled]);

  return <section data-specimen={slug} data-loading={loaded ? undefined : ''} aria-label={name} className="flex min-w-0 flex-col gap-3">
    <h2 className="text-sm font-semibold"><Link variant="subtle" href={screenOf(slug) ? `/examples/${slug}` : `/components/${slug}`}>{name}</Link></h2>
    {!loaded ? <p className="text-body text-foreground-tertiary">Loading…</p>
      : 'problem' in loaded ? <p data-problem className="text-body text-foreground-tertiary">{loaded.problem}</p>
        : loaded.pieces.map(piece => <div key={piece.name} data-example={piece.name} className="flex min-w-0 flex-col gap-2">
          {loaded.pieces.length > 1 && <h3 className="text-xs font-medium text-foreground-secondary">{piece.name}</h3>}
          <div className={variants.length > 1 ? 'grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2' : 'grid min-w-0 grid-cols-1'}>
            {variants.map(variant => <figure key={variant.id} data-look={variant.id} className="flex min-w-0 flex-col gap-1.5">
              {variants.length > 1 && <figcaption className="text-2xs text-foreground-tertiary">{variant.label}</figcaption>}
              <KitThemeScope theme={variant.theme} className="flex min-w-0 flex-1">
                <div className="min-w-0 flex-1 overflow-x-auto rounded-card border border-border bg-background p-6 text-body text-foreground"><KitProvider>
                  <PreviewStage><PreviewBoundary fallback="This preview could not be drawn.">{piece.render()}</PreviewBoundary></PreviewStage>
                </KitProvider></div>
              </KitThemeScope>
            </figure>)}
          </div>
        </div>)}
  </section>;
});
