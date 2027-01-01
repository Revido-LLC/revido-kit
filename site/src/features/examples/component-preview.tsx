'use client';
import {useMemo, useState, type ReactNode} from 'react';
import {Button, Icon, KitThemeScope, OverlayHost, Tooltip} from '@revido/kit';
import {createKitThemeSnapshot, revidoTheme} from '@revido/kit/tokens';
import {Moon, PilcrowLeft, Smartphone, Sun, type LucideIcon} from 'lucide-react';
import {themeFromGuide} from '../brand/brand-model';
import {CodeBlock, CopyCode} from '../catalog/code-block';
import {withImports, type ImportPaths} from '../catalog/component-doc-helpers';
import {wrapLongElements} from '../catalog/highlight';
import {LiveExample} from '../catalog/live-example';
import type {PreviewPolicy} from '../catalog/preview-policy';
import {PropControls, defaultValues, genericSnippet, type PreviewControls} from '../catalog/prop-controls';
import {stageRoom} from '../catalog/stage-room';
import {useLiveModule, type ControlValues} from '../catalog/use-live-module';
import {useStudio} from '../studio/provider';

export interface ComponentPreviewProps {
  slug: string;
  /** The component a part belongs to; its live examples stand in when the part has none. */
  parentSlug?: string;
  component: string;
  controls: PreviewControls;
  /** The documented props, to tell a control that is a prop from one that only changes the demo. */
  propNames: readonly string[];
  previewPolicy?: PreviewPolicy;
  /** The first example: what the stage shows when the component has no controls. */
  example?: {name: string; code: string};
  importLine: string;
  importPaths: ImportPaths;
}

/** Stages that would put a dialog over the page as soon as they run, so they wait for a click. */
const OPENS_BY_ITSELF: ReadonlySet<string> = new Set(['attachment-preview']);

function Toggle({icon, label, isOn, onPress}: {icon: LucideIcon; label: string; isOn: boolean; onPress: () => void}) {
  return <Tooltip content={label}><Button variant="ghost" size="icon" aria-label={label} aria-pressed={isOn} onPress={onPress}><Icon as={icon} /></Button></Tooltip>;
}

/** Overlays open in the page's own layer, outside this stage, so a right to left stage hosts its own. */
function Direction({isRtl, children}: {isRtl: boolean; children: ReactNode}) {
  return isRtl ? <div dir="rtl" className="stage-direction"><OverlayHost>{children}</OverlayHost></div> : <>{children}</>;
}

/**
 * The stage at the top of a component page: the component live, its props as controls beside it and the code for exactly
 * what the stage shows under it. The stage can be turned dark (or light), right to left and as narrow as a phone.
 */
export function ComponentPreview({slug, parentSlug, component, controls, propNames, previewPolicy, example, importLine, importPaths}: ComponentPreviewProps) {
  const live = useLiveModule(slug, parentSlug);
  const {theme, brand} = useStudio();
  const [values, setValues] = useState<ControlValues>(() => defaultValues(controls));
  const [isFlipped, setFlipped] = useState(false);
  const [isRtl, setRtl] = useState(false);
  const [isPhone, setPhone] = useState(false);
  const mode = isFlipped ? (theme === 'dark' ? 'light' : 'dark') : theme;
  const snapshot = useMemo(() => createKitThemeSnapshot(brand ? themeFromGuide(brand) : revidoTheme, mode), [brand, mode]);
  const update = (patch: ControlValues) => setValues(current => ({...current, ...patch}));

  const hasControls = Object.keys(controls).length > 0;
  const shown = live?.examples.find(item => item.name === example?.name);
  const render = hasControls && live?.playground ? () => live.playground!(values, update) : shown?.render ?? live?.preview;
  const source = hasControls ? live?.playgroundCode?.(values) ?? genericSnippet(component, values, propNames) : example?.code ?? genericSnippet(component, {}, propNames);
  const code = withImports(wrapLongElements(source), importPaths, importLine);

  return <section aria-label={`${component}, live`} className="doc-preview" data-controls={hasControls || undefined} data-live={live ? '' : undefined} style={stageRoom(slug)}>
    <div className="stage-view">
      <div className="stage-tools" role="group" aria-label="Stage">
        <Toggle icon={theme === 'dark' ? Sun : Moon} label={theme === 'dark' ? 'Light stage' : 'Dark stage'} isOn={isFlipped} onPress={() => setFlipped(value => !value)} />
        <Toggle icon={PilcrowLeft} label="Right to left" isOn={isRtl} onPress={() => setRtl(value => !value)} />
        <Toggle icon={Smartphone} label="Phone width" isOn={isPhone} onPress={() => setPhone(value => !value)} />
      </div>
      <KitThemeScope theme={snapshot} className="stage-scope">
        <Direction isRtl={isRtl}>
          <div className="preview-content" data-mode={isFlipped ? mode : undefined} data-phone={isPhone || undefined}>
            <LiveExample key={slug} isLarge isRtl={isRtl} label={`${component} preview`} loading={!live} render={render} onDemand={previewPolicy?.actsOnMount ?? OPENS_BY_ITSELF.has(slug)} />
          </div>
        </Direction>
      </KitThemeScope>
    </div>
    {hasControls ? <PropControls controls={controls} values={values} onChange={update} onReset={() => setValues(defaultValues(controls))} /> : null}
    <div className="example-code">
      <div className="example-code-tools"><span>{!hasControls && example ? example.name : live && !live.playgroundCode ? 'The props in code' : 'Code'}</span><CopyCode code={code} /></div>
      <CodeBlock label={`${component} code`}>{code}</CodeBlock>
    </div>
  </section>;
}
