'use client';
import {useEffect, useState, type ReactNode} from 'react';
import {Button, Checkbox, KitProvider, NumberField, Select, Tab, TabList, TabPanel, Tabs, TextField} from '@revido/kit';
import {loadPreview} from '../examples/load-preview';
import {CodeBlock} from './code-block';
import {PreviewBoundary} from './preview-boundary';
import {PreviewStage} from './preview-stage';
import {RegistryText} from './registry-text';
import {actsOnMountPreview, type PreviewPolicy} from './preview-policy';
import {useScrollRegion} from './scroll-region';
import {pairExamples, type LiveExample, type PairedExample, type RegistryExample} from './pair-examples';

/** One live control, as the registry documents it from a component's `controls`. */
export type PreviewControl =
  | {type: 'select'; options: readonly string[]; default: string; description?: string}
  | {type: 'boolean'; default: boolean; description?: string}
  | {type: 'text'; default: string; description?: string}
  | {type: 'number'; default: number; min?: number; max?: number; step?: number; description?: string};
export type PreviewControls = Record<string, PreviewControl>;
type ControlValue = string | number | boolean;
type ControlValues = Record<string, ControlValue>;

/** The pieces of a compiled examples module the example blocks use; all rendering stays in `loadPreview()`. */
type LiveModule = {
  examples: LiveExample[];
  playground?: (values: ControlValues, setValues: (patch: ControlValues) => void) => ReactNode;
  playgroundCode?: (values: ControlValues) => string;
};

const defaultValues = (controls: PreviewControls): ControlValues =>
  Object.fromEntries(Object.entries(controls).map(([name, control]) => [name, control.default]));

/** One JSX attribute for a control value: shorthand for a true boolean, braces for numbers and unsafe strings. */
function attribute(name: string, value: ControlValue): string {
  if (typeof value === 'boolean') return value ? name : `${name}={false}`;
  if (typeof value === 'number') return `${name}={${value}}`;
  return /["\n]/.test(value) ? `${name}={${JSON.stringify(value)}}` : `${name}="${value}"`;
}

/** The snippet a component without its own `playgroundCode` gets: its name plus every current control value. */
function genericSnippet(component: string, values: ControlValues): string {
  const attributes = Object.entries(values).map(([name, value]) => attribute(name, value));
  return attributes.length > 0 ? `<${component} ${attributes.join(' ')} />` : `<${component} />`;
}

/** The framed box around a live render. Wide content scrolls inside it. */
function Canvas({label, className, children}: {label: string; className?: string; children: ReactNode}) {
  const region = useScrollRegion<HTMLDivElement>(label);
  return <div {...region} className={className ? `example-canvas ${className}` : 'example-canvas'}><PreviewStage>{children}</PreviewStage></div>;
}

function ControlField({name, control, value, onChange}: {name: string; control: PreviewControl; value: ControlValue | undefined; onChange: (value: ControlValue) => void}) {
  if (control.type === 'boolean') return <Checkbox isSelected={value === true} onChange={onChange}>{name}</Checkbox>;
  if (control.type === 'select') return <Select
    label={name}
    size="compact"
    items={control.options.map(option => ({id: option, label: option}))}
    selectedKey={String(value ?? control.default)}
    onSelectionChange={key => { if (key != null) onChange(String(key)); }}
  />;
  if (control.type === 'number') return <NumberField label={name} size="compact" value={Number(value ?? control.default)} onChange={onChange} minValue={control.min} maxValue={control.max} step={control.step} />;
  return <TextField label={name} size="compact" value={String(value ?? control.default)} onChange={onChange} />;
}

/**
 * The live playground render, kept in its own component so the hooks it uses stay in a stable component
 * position: the playground function is called during render, and calling it inline would let its hooks
 * change the hook order of `Playground` when controls or values change.
 */
function PlaygroundCanvas({render, values, update}: {render: NonNullable<LiveModule['playground']>; values: ControlValues; update: (patch: ControlValues) => void}) {
  return <KitProvider><PreviewBoundary fallback={<p className="example-note">This preview could not be rendered for these values.</p>}>{render(values, update)}</PreviewBoundary></KitProvider>;
}

/**
 * Interactive controls for a component's documented `controls`: the live preview is the compiled playground from
 * `loadPreview()`, and the JSX snippet beside it follows the same values so what you see is what you copy.
 */
function Playground({component, controls, playground, playgroundCode, onDemand}: {component: string; controls: PreviewControls; playground?: LiveModule['playground']; playgroundCode?: LiveModule['playgroundCode']; onDemand: boolean}) {
  const [values, setValues] = useState<ControlValues>(() => defaultValues(controls));
  const [started, setStarted] = useState(!onDemand);
  const [copied, setCopied] = useState(false);
  useEffect(() => setValues(defaultValues(controls)), [controls]);
  useEffect(() => setStarted(!onDemand), [onDemand]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  const update = (patch: ControlValues) => setValues(current => ({...current, ...patch}));
  const snippet = playgroundCode?.(values) ?? genericSnippet(component, values);
  const copy = () => { void navigator.clipboard.writeText(snippet).then(() => setCopied(true)).catch(() => undefined); };
  return (
    <section className="example-block" aria-labelledby="playground-heading">
      <div className="example-block-head">
        <h3 id="playground-heading">Try the props</h3>
        <p>Change a control: the preview and the snippet update together.</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(controls).map(([name, control]) => <ControlField key={name} name={name} control={control} value={values[name]} onChange={value => update({[name]: value})} />)}
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Canvas label={`${component} preview`} className="playground-canvas">
          {playground
            ? started
              ? <PlaygroundCanvas render={playground} values={values} update={update} />
              : <div className="example-ondemand">
                  <p className="example-note">This preview opens a dialog or takes focus as soon as it runs, so it starts when you ask.</p>
                  <Button variant="outline" size="sm" onPress={() => setStarted(true)}>Show live preview</Button>
                </div>
            : <p className="example-note">Loading preview…</p>}
        </Canvas>
        <div className="example-code">
          <div className="example-code-tools">
            <Button variant="outline" size="sm" shape="control" onPress={copy}>{copied ? 'Copied' : 'Copy JSX'}</Button>
            <Button variant="ghost" size="sm" onPress={() => setValues(defaultValues(controls))}>Reset</Button>
          </div>
          <CodeBlock label={`${component} code`}>{snippet}</CodeBlock>
        </div>
      </div>
    </section>
  );
}

function ExampleBlock({example, loading, onDemand, previewAbove}: {example: PairedExample; loading: boolean; onDemand: boolean; previewAbove: boolean}) {
  const [copied, setCopied] = useState(false);
  const [started, setStarted] = useState(!onDemand);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = () => { void navigator.clipboard.writeText(example.code).then(() => setCopied(true)).catch(() => undefined); };
  const withPreview = !previewAbove && (loading || Boolean(example.render));
  const code = <div className="example-code">
    <div className="example-code-tools">
      {!example.runnable && <p className="example-note">Usage fragment. Supply the application values shown below.</p>}
      <Button variant="outline" size="sm" shape="control" className="example-copy" onPress={copy}>{copied ? 'Copied' : example.runnable ? 'Copy runnable example' : 'Copy fragment'}</Button>
    </div>
    <CodeBlock label={`${example.name} code`}>{example.code}</CodeBlock>
  </div>;
  return (
    <section data-example-block data-example-loading={loading && !previewAbove ? '' : undefined} aria-label={example.name} className="example-block">
      <div className="example-block-head">
        <h3>{example.name}</h3>
        {example.description && <p><RegistryText>{example.description}</RegistryText></p>}
      </div>
      {withPreview ? <Tabs defaultSelectedKey="preview">
        <TabList aria-label={`${example.name} view`}>
          <Tab id="preview">Preview</Tab>
          <Tab id="code">Code</Tab>
        </TabList>
        <TabPanel id="preview">
          <Canvas label={`${example.name} preview`}>
            {example.render
              ? started
                ? <KitProvider><PreviewBoundary fallback={<p className="example-note">This example could not be rendered. The code is still available.</p>}>{example.render()}</PreviewBoundary></KitProvider>
                : <div className="example-ondemand">
                    <p className="example-note">This example opens a dialog or takes focus as soon as it runs, so it starts when you ask.</p>
                    <Button variant="outline" size="sm" onPress={() => setStarted(true)}>Show live preview</Button>
                  </div>
              : <p className="example-note">Loading preview…</p>}
          </Canvas>
        </TabPanel>
        <TabPanel id="code">{code}</TabPanel>
      </Tabs> : <>{previewAbove && <p className="example-note">See the interactive version under Live examples above.</p>}{code}</>}
    </section>
  );
}

/** One Preview | Code block per documented example; the live render is paired to the documentation by name. */
/**
 * `previewAbove` is for pages whose live examples already render full width at the top of the page: the blocks then
 * show only the code and point there, so no example is rendered twice.
 */
export function ExampleBlocks({slug, parentSlug, component, controls, previewPolicy, examples, previewAbove = false}: {
  slug: string;
  /** The parent component's slug for a part, so its page can borrow the parent's live examples. */
  parentSlug?: string;
  component: string;
  controls?: PreviewControls;
  previewPolicy?: PreviewPolicy;
  examples: readonly RegistryExample[];
  previewAbove?: boolean;
}) {
  const [live, setLive] = useState<LiveModule | null>(null);
  useEffect(() => {
    let active = true;
    setLive(null);
    let usedParentFallback = false;
    loadPreview(slug)
      .then(module => {
        if (!active) return null;
        // A part's own module may have no live examples; fall back to the parent's so shared interactive demos render.
        if (!parentSlug || parentSlug === slug || (module?.examples.length ?? 0) > 0) return module;
        usedParentFallback = true;
        return loadPreview(parentSlug);
      })
      .then(module => {
        if (!active) return;
        const meta = module?.meta as unknown as {playground?: LiveModule['playground']; playgroundCode?: LiveModule['playgroundCode']} | undefined;
        const rawExamples = previewAbove ? [] : module?.examples ?? [];
        // Never overwrite a subcomponent's own code-only "Literal anatomy" block with its parent's anatomy snippet.
        const filteredExamples = usedParentFallback ? rawExamples.filter(example => example.name !== 'Literal anatomy') : rawExamples;
        setLive({examples: filteredExamples, playground: meta?.playground, playgroundCode: meta?.playgroundCode});
      })
      .catch(() => { if (active) setLive({examples: []}); });
    return () => { active = false; };
  }, [slug, parentSlug, previewAbove]);
  const paired = pairExamples(examples, live?.examples ?? []);
  const hasControls = Boolean(controls && Object.keys(controls).length > 0);
  if (paired.length === 0 && !hasControls) return null;
  const onDemand = actsOnMountPreview(slug, previewPolicy);
  return (
    <section className="example-blocks" aria-labelledby="examples-heading">
      <h2 id="examples-heading">Examples</h2>
      {controls && Object.keys(controls).length > 0 && <Playground key={slug} component={component} controls={controls} playground={live?.playground} playgroundCode={live?.playgroundCode} onDemand={onDemand} />}
      {paired.map(example => <ExampleBlock key={example.name} example={example} loading={live === null} onDemand={onDemand} previewAbove={previewAbove} />)}
    </section>
  );
}
