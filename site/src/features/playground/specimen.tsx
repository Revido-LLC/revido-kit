'use client';

import {memo, useEffect, useState, type ReactNode} from 'react';
import {KitProvider, KitThemeScope, Link, SectionHeading} from '@revido/kit';
import type {KitThemeSnapshot} from '@revido/kit/tokens';
import {PreviewBoundary} from '../catalog/preview-boundary';
import {actsOnMountPreview} from '../catalog/preview-policy';
import {PreviewStage} from '../catalog/preview-stage';
import {loadPreview} from '../examples/load-preview';
import {WorkflowDemo} from '../examples/workflow-demo';
import {workflowExamples, type WorkflowSlug} from '../examples/workflow-examples';

export interface Variant {id: string; label: string; theme: KitThemeSnapshot}
interface Piece {
  name: string;
  /** `onReady` is for a piece that is a `screen`: its code comes after this, so at first it draws nothing. */
  render: (onReady?: () => void) => ReactNode;
}
export type Loaded = {pieces: Piece[]} | {problem: string};
/** Tells the page which preview of a component is on screen, or that it has none yet. */
export type Settle = (slug: string, key: string | null) => void;
export const previewKey = (slug: string, examples: boolean) => `${slug}:${examples}`;

export const screenOf = (slug: string) => workflowExamples.find(example => example.slug === slug);

async function piecesOf(slug: string, examples: boolean): Promise<Piece[]> {
  const module = await loadPreview(slug);
  if (!module) return [];
  const preview = module.meta.preview;
  if (preview && !examples) return [{name: 'Preview', render: () => preview()}];
  const pieces = module.examples.map(example => ({name: example.name, render: () => example.render()}));
  return examples ? pieces : pieces.slice(0, 1);
}

/**
 * A part such as `CardTitle` has no example of its own, so it is shown inside its parent's. `alone` is for a page of its
 * own, where a preview that opens a dialog or takes focus does no harm.
 */
export async function loadPieces(slug: string, parent: string | undefined, examples: boolean, alone = false): Promise<Loaded> {
  const screen = screenOf(slug);
  if (screen) return {pieces: [{name: screen.title, render: onReady => <WorkflowDemo workflow={slug as WorkflowSlug} onReady={onReady} />}]};
  if (!alone && (actsOnMountPreview(slug) || (parent && actsOnMountPreview(parent)))) return {problem: 'This one opens a dialog or takes focus by itself. See it on its own page.'};
  const own = await piecesOf(slug, examples);
  if (own.length > 0) return {pieces: own};
  const shared = parent ? await piecesOf(parent, examples) : [];
  return shared.length > 0 ? {pieces: shared} : {problem: 'No preview for this component.'};
}

/** One component, drawn once per theme variant from the same live example, so any difference is the theme. */
export const Specimen = memo(function Specimen({slug, name, parent, variants, examples, onSettled, screen = false}: {slug: string; name: string; parent?: string; variants: readonly Variant[]; examples: boolean; onSettled: Settle; /** Fills the window with the first example in the first variant. */ screen?: boolean}) {
  const [result, setResult] = useState<{key: string; loaded: Loaded} | null>(null);
  const key = previewKey(slug, examples);
  const loaded = result?.key === key ? result.loaded : null;
  useEffect(() => {
    let active = true;
    loadPieces(slug, parent, examples)
      .catch((): Loaded => ({problem: 'This preview could not be loaded.'}))
      .then(next => { if (active) setResult({key, loaded: next}); });
    return () => { active = false; };
  }, [slug, parent, examples, key]);
  const shown = loaded !== null;
  useEffect(() => {
    onSettled(slug, shown ? key : null);
    return () => onSettled(slug, null);
  }, [slug, key, shown, onSettled]);

  if (screen && loaded && !('problem' in loaded)) return <section data-specimen={slug} data-look={variants[0]!.id} aria-label={name}>
    <KitThemeScope theme={variants[0]!.theme}><div className="min-h-dvh bg-background text-body text-foreground [--screen-height:100dvh]"><KitProvider>
      <PreviewBoundary fallback={<span data-problem>This preview could not be drawn.</span>}>{loaded.pieces[0]!.render()}</PreviewBoundary>
    </KitProvider></div></KitThemeScope>
  </section>;

  return <section data-specimen={slug} data-loading={loaded ? undefined : ''} aria-label={name} className="flex min-w-0 flex-col gap-3">
    <SectionHeading title={<Link variant="subtle" href={screenOf(slug) ? `/examples/${slug}` : `/components/${slug}`}>{name}</Link>} />
    {!loaded ? <p className="text-body text-foreground-tertiary">Loading…</p>
      : 'problem' in loaded ? <p data-problem className="text-body text-foreground-tertiary">{loaded.problem}</p>
        : loaded.pieces.map(piece => <div key={piece.name} data-example={piece.name} className="flex min-w-0 flex-col gap-2">
          {loaded.pieces.length > 1 && <SectionHeading title={piece.name} level={3} size="sm" />}
          <div className={variants.length > 1 ? 'grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2' : 'grid min-w-0 grid-cols-1'}>
            {variants.map(variant => <figure key={variant.id} data-look={variant.id} className="flex min-w-0 flex-col gap-1.5">
              {variants.length > 1 && <figcaption className="text-2xs text-foreground-tertiary">{variant.label}</figcaption>}
              <KitThemeScope theme={variant.theme} className="flex min-w-0 flex-1">
                <div className="grid min-w-0 flex-1 grid-cols-1 items-start overflow-x-auto rounded-card border border-border bg-background p-6 text-body text-foreground"><KitProvider>
                  <PreviewStage><PreviewBoundary fallback={<span data-problem>This preview could not be drawn.</span>}>{piece.render()}</PreviewBoundary></PreviewStage>
                </KitProvider></div>
              </KitThemeScope>
            </figure>)}
          </div>
        </div>)}
  </section>;
});
