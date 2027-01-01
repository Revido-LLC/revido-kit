'use client';
import {createElement, lazy, Suspense, useEffect, useMemo, useState, type CSSProperties, type ReactNode} from 'react';
import {Button, Icon, KitProvider, KitThemeScope, Link, OverlayHost, Tooltip} from '@revido/kit';
import {createKitThemeSnapshot, revidoTheme} from '@revido/kit/tokens';
import {Moon, PilcrowLeft, Smartphone, Sun, type LucideIcon} from 'lucide-react';
import {themeFromGuide} from '../brand/brand-model';
import {CodeBlock, CopyCode} from '../catalog/code-block';
import {withImports, type ImportPaths} from '../catalog/component-doc-helpers';
import {wrapLongElements} from '../catalog/highlight';
import {LiveExample} from '../catalog/live-example';
import type {PreviewPolicy} from '../catalog/preview-policy';
import {FEW, PropControls, defaultValues, genericSnippet, type PreviewControls} from '../catalog/prop-controls';
import {PreviewBoundary} from '../catalog/preview-boundary';
import {editorCode, SITE_STAGES} from '../catalog/site-stages';
import {stageCode, type PropDefaults} from '../catalog/stage-code';
import {loadStagePicture} from '../catalog/load-stage-picture';
import {stagePicture, type StagePicture} from '../catalog/stage-pictures';
import {stageRoom} from '../catalog/stage-room';
import {useLiveModule, type ControlValues} from '../catalog/use-live-module';
import {reloadIfOutdated} from '../loading/recover';
import {useStudio} from '../studio/provider';

export interface ComponentPreviewProps {
  slug: string;
  /** The component a part belongs to; its live examples stand in when the part has none. */
  parentSlug?: string;
  component: string;
  controls: PreviewControls;
  /** The documented props, to tell a control that is a prop from one that only changes the demo. */
  propNames: readonly string[];
  /** What a prop is when nobody sets it, so the code leaves it out. */
  propDefaults: PropDefaults;
  previewPolicy?: PreviewPolicy;
  /** The first example: what the stage shows when the component has no controls. */
  example?: {name: string; code: string};
  importLine: string;
  importPaths: ImportPaths;
}

const EditorStage = lazy(() => import('../catalog/showcase/editor-stage'));

/** Stages that would put a dialog over the page as soon as they run, so they wait for a click. */
const OPENS_BY_ITSELF: ReadonlySet<string> = new Set(['attachment-preview']);

function Toggle({icon, label, isOn, onPress}: {icon: LucideIcon; label: string; isOn: boolean; onPress: () => void}) {
  return <Tooltip content={label}><Button variant="ghost" size="icon" aria-label={label} aria-pressed={isOn} onPress={onPress}><Icon as={icon} /></Button></Tooltip>;
}

/** A still picture beside something live: it stands in a box of a known size, and nobody can reach into it. */
function Picture({picture}: {picture: StagePicture}) {
  const [draw, setDraw] = useState<(() => ReactNode) | null>(null);
  useEffect(() => {
    let active = true;
    loadStagePicture(picture).then(next => { if (active) setDraw(() => next); }).catch(() => {});
    return () => { active = false; };
  }, [picture]);
  return <div className="stage-picture" data-framed={picture.isFramed || undefined} style={{'--picture-height': `${picture.height}px`, '--picture-width': picture.width ? `${picture.width}px` : '100%'} as CSSProperties} aria-hidden="true" inert>
    {draw ? <KitProvider><PreviewBoundary fallback={null}>{createElement(draw)}</PreviewBoundary></KitProvider> : null}
  </div>;
}

/** What draws the stages this site makes itself (site-stages.ts). */
function useSiteStage(slug: string): {render?: () => ReactNode; hasFailed: boolean; retry: () => void} {
  const [render, setRender] = useState<(() => ReactNode) | undefined>();
  const [hasFailed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!Object.hasOwn(SITE_STAGES, slug)) return;
    let active = true;
    setFailed(false);
    import('../catalog/showcase/stages').then(({stages}) => { if (active) setRender(() => stages[slug]); }).catch((error: unknown) => {
      if (!active) return;
      setFailed(true);
      void reloadIfOutdated(error);
    });
    return () => { active = false; };
  }, [slug, attempt]);
  return {render, hasFailed, retry: () => setAttempt(count => count + 1)};
}

/** Overlays open in the page's own layer, outside this stage, so a right to left stage hosts its own. */
function Direction({isRtl, children}: {isRtl: boolean; children: ReactNode}) {
  return isRtl ? <div dir="rtl" className="stage-direction"><OverlayHost>{children}</OverlayHost></div> : <>{children}</>;
}

/**
 * The stage at the top of a component page: the component live, its props as controls beside it and the code for exactly
 * what the stage shows under it. The stage can be turned dark (or light), right to left and as narrow as a phone.
 */
export function ComponentPreview({slug, parentSlug, component, controls, propNames, propDefaults, previewPolicy, example, importLine, importPaths}: ComponentPreviewProps) {
  const {live, hasFailed, retry} = useLiveModule(slug, parentSlug);
  const {theme, brand} = useStudio();
  const [values, setValues] = useState<ControlValues>(() => defaultValues(controls));
  const [isFlipped, setFlipped] = useState(false);
  const [isRtl, setRtl] = useState(false);
  const [isPhone, setPhone] = useState(false);
  const mode = isFlipped ? (theme === 'dark' ? 'light' : 'dark') : theme;
  const snapshot = useMemo(() => createKitThemeSnapshot(brand ? themeFromGuide(brand) : revidoTheme, mode), [brand, mode]);
  const update = (patch: ControlValues) => setValues(current => ({...current, ...patch}));

  const siteCode = Object.hasOwn(SITE_STAGES, slug) ? SITE_STAGES[slug] : undefined;
  const site = useSiteStage(slug);
  const siteStage = site.render;
  const picture = stagePicture(slug);
  const hasControls = Object.keys(controls).length > 0;
  const shown = live?.examples.find(item => item.name === example?.name);
  const isEditor = slug === 'editor';
  const render = isEditor ? () => <Suspense fallback={null}><EditorStage {...values} /></Suspense> : siteCode ? siteStage : hasControls && live?.playground ? () => live.playground!(values, update) : shown?.render ?? live?.preview;
  const source = isEditor ? editorCode(values) : siteCode ? siteCode : hasControls ? live?.playgroundCode?.(values) ?? stageCode(slug, values, propDefaults) ?? genericSnippet(component, values, propNames) : example?.code ?? genericSnippet(component, {}, propNames);
  const code = withImports(wrapLongElements(source), importPaths, importLine);

  return <section aria-label={`${component}, live`} className="doc-preview" data-controls={hasControls ? Object.keys(controls).length > FEW ? 'beside' : 'below' : undefined} data-live={live ? '' : undefined} style={stageRoom(slug)}>
    <h2 className="sr-only">Live preview</h2>
    <div className="stage-view">
      <div className="stage-tools" role="group" aria-label="Stage">
        <Toggle icon={theme === 'dark' ? Sun : Moon} label={theme === 'dark' ? 'Light stage' : 'Dark stage'} isOn={isFlipped} onPress={() => setFlipped(value => !value)} />
        <Toggle icon={PilcrowLeft} label="Right to left" isOn={isRtl} onPress={() => setRtl(value => !value)} />
        <Toggle icon={Smartphone} label="Phone width" isOn={isPhone} onPress={() => setPhone(value => !value)} />
      </div>
      <KitThemeScope theme={snapshot} className="stage-scope">
        <Direction isRtl={isRtl}>
          <div className="preview-content" data-mode={isFlipped ? mode : undefined} data-phone={isPhone || undefined}>
            {picture ? <div className="stage-picture-frame"><Picture picture={picture} /><p dir="auto" className="stage-note">{picture.kind === 'drawing'
              ? <>This map is a drawing. The real one is Google Maps, and it needs your own key: pass it to <Link href="/components/map-provider">MapProvider</Link>.</>
              : 'The picture shows it open. The real one is below: try it.'}</p></div> : null}
            {picture?.kind === 'drawing' ? null : <LiveExample key={slug} under={2} isLarge={!picture} isRtl={isRtl} label={`${component} preview`} loading={siteCode ? !siteStage : !live} onRetry={siteCode ? site.hasFailed ? site.retry : undefined : hasFailed ? retry : undefined} render={render} onDemand={previewPolicy?.actsOnMount ?? OPENS_BY_ITSELF.has(slug)} />}
          </div>
        </Direction>
      </KitThemeScope>
    </div>
    {hasControls ? <PropControls slug={slug} controls={controls} values={values} onChange={update} onReset={() => setValues(defaultValues(controls))} /> : null}
    <div className="example-code">
      <div className="example-code-tools"><span>{!hasControls && !siteCode && example ? example.name : 'Code'}</span><span className="example-code-start"><Link href="/docs" variant="subtle">First time? Install the Kit</Link></span><CopyCode code={code} /></div>
      <CodeBlock label={`${component} code`}>{code}</CodeBlock>
    </div>
  </section>;
}
