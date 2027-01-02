'use client';

import {Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {Icon, KitProvider, KitThemeScope} from '@revido/kit';
import {BadgeCheck, Blocks, BookOpen, Bot, LayoutGrid, Palette, SlidersHorizontal, Sparkles, SquareCheckBig, type LucideIcon} from 'lucide-react';
import {PreviewBoundary} from '../catalog/preview-boundary';
import {actsOnMountPreview} from '../catalog/preview-policy';
import {PreviewStage} from '../catalog/preview-stage';
import {RegistryText} from '../catalog/registry-text';
import {lazyPart} from '../loading/lazy-part';
import {LoadBoundary} from '../loading/load-boundary';
import {loadPreview} from '../examples/load-preview';
import {POSTERS} from '../seo/share-card/posters';
import type {PosterIcon, SearchEntry, SearchPicture} from './search-model';

const WorkflowDemo = lazyPart(() => import('../examples/workflow-demo').then(part => part.WorkflowDemo));
const SampleApp = lazyPart(async () => {
  const [{ClinicApp}, {APPS}] = await Promise.all([import('../home/apps/clinic-app'), import('../home/apps/looks')]);
  const {theme} = APPS.find(app => app.id === 'clinic')!;
  return () => <KitThemeScope theme={theme}><div className="search-picture-app"><ClinicApp /></div></KitThemeScope>;
});
const ICONS: Record<PosterIcon, LucideIcon> = {book: BookOpen, blocks: Blocks, palette: Palette, sliders: SlidersHorizontal, sparkles: Sparkles, bot: Bot, check: SquareCheckBig, badge: BadgeCheck, apps: LayoutGrid};

/** Shrinks a live picture that is larger than its frame; a small one keeps its real size. */
function Fit({children, app = false}: {children: ReactNode; app?: boolean}) {
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = stage.current;
    const frame = element?.parentElement;
    if (!element || !frame || typeof ResizeObserver === 'undefined') return;
    const {paddingInlineStart, paddingInlineEnd} = getComputedStyle(frame);
    const room = parseFloat(paddingInlineStart) + parseFloat(paddingInlineEnd);
    const fit = () => {
      if (element.offsetWidth) element.style.setProperty('--fit', String(Math.min(1, (frame.clientWidth - room) / element.offsetWidth, (frame.clientHeight - room) / element.offsetHeight)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);
  return <div ref={stage} className="search-picture-fit" data-app={app || undefined}>{children}</div>;
}

function ComponentPicture({slug}: {slug: string}) {
  const [preview, setPreview] = useState<{slug: string; node: ReactNode}>();
  useEffect(() => {
    if (actsOnMountPreview(slug)) return;
    let active = true;
    loadPreview(slug).then(module => {
      if (active && module && typeof module.meta.preview === 'function') setPreview({slug, node: module.meta.preview()});
    }, () => undefined);
    return () => {active = false;};
  }, [slug]);
  // The last picture never stands beside another component's name.
  if (preview?.slug !== slug) return null;
  return <KitProvider><PreviewBoundary fallback={null} onError={() => undefined}><Fit><PreviewStage>{preview.node}</PreviewStage></Fit></PreviewBoundary></KitProvider>;
}

function Picture({picture}: {picture: SearchPicture}) {
  if (picture.type === 'component') return <ComponentPicture key={picture.slug} slug={picture.slug} />;
  if (picture.type === 'example') return <Suspense fallback={null}><Fit app><WorkflowDemo workflow={picture.slug} /></Fit></Suspense>;
  if (picture.type === 'apps') return <Suspense fallback={null}><Fit app><SampleApp /></Fit></Suspense>;
  return <Icon as={ICONS[picture.icon]} tone="inherit" />;
}

/**
 * The highlighted result, live, beside the list. It repeats what the option already says, so assistive tech skips it,
 * and nothing in it can take the focus.
 */
export function SearchPreview({entry}: {entry: SearchEntry}) {
  const [shown, setShown] = useState(entry);
  // Somebody who holds the arrow key down passes many results: only the one they stop at is drawn.
  useEffect(() => {
    const timer = setTimeout(() => setShown(entry), 70);
    return () => clearTimeout(timer);
  }, [entry]);
  const poster = shown.picture.type === 'poster' ? POSTERS[shown.picture.poster] : undefined;
  return <div className="search-preview" aria-hidden="true" inert>
    <div key={shown.href} className="search-picture" data-picture={shown.picture.type} style={poster && {'--picture-ground': poster.ground, '--picture-ink': poster.ink} as CSSProperties}><LoadBoundary fallback={null}><Picture picture={shown.picture} /></LoadBoundary></div>
    <div className="search-about">
      <p className="search-about-title">{shown.title}</p>
      <p className="search-about-text"><RegistryText links={false}>{shown.description}</RegistryText></p>
    </div>
  </div>;
}
