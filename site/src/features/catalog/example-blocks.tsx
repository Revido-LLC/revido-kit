'use client';
import {Component, useEffect, useState, type ErrorInfo, type ReactNode} from 'react';
import {Button, KitProvider, Tab, TabList, TabPanel, Tabs} from '@revido-llc/kit';
import {loadPreview} from '../examples/load-preview';
import {pairExamples, type LiveExample, type PairedExample, type RegistryExample} from './pair-examples';

type Live = {examples: LiveExample[]; preview: (() => ReactNode) | null};

/** A misbehaving example must not take the page down: show a note and keep the docs and code. */
class PreviewBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  componentDidCatch(_error: Error, _info: ErrorInfo) { /* the note below is the report */ }
  render() { return this.state.failed ? <p className="example-note">This example could not be rendered. The code is still available.</p> : this.props.children; }
}

function ExampleBlock({example, loading, note}: {example: PairedExample; loading: boolean; note: string}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = () => { void navigator.clipboard.writeText(example.code).then(() => setCopied(true)).catch(() => undefined); };
  return (
    <section data-example-block aria-label={example.name} className="example-block">
      <div className="example-block-head">
        <h3>{example.name}</h3>
        {example.description && <p>{example.description}</p>}
      </div>
      <Tabs defaultSelectedKey="preview">
        <TabList aria-label={`${example.name} view`}>
          <Tab id="preview">Preview</Tab>
          <Tab id="code">Code</Tab>
        </TabList>
        <TabPanel id="preview">
          <div className="example-canvas">
            {example.render
              ? <KitProvider><PreviewBoundary>{example.render()}</PreviewBoundary></KitProvider>
              : <p className="example-note">{loading ? 'Loading preview…' : note}</p>}
          </div>
        </TabPanel>
        <TabPanel id="code">
          <div className="example-code">
            <Button variant="outline" size="sm" className="example-copy" onPress={copy}>{copied ? 'Copied' : 'Copy code'}</Button>
            <pre><code>{example.code}</code></pre>
          </div>
        </TabPanel>
      </Tabs>
    </section>
  );
}

/** One Preview | Code block per documented example; the live render is paired to the documentation by name. */
/**
 * `previewAbove` is for pages whose live examples already render full width at the top of the page: the blocks then
 * show only the code and point there, so no example is rendered twice.
 */
export function ExampleBlocks({slug, examples, previewAbove = false}: {slug: string; examples: readonly RegistryExample[]; previewAbove?: boolean}) {
  const [live, setLive] = useState<Live | null>(null);
  useEffect(() => {
    if (previewAbove) { setLive({examples: [], preview: null}); return; }
    let active = true;
    setLive(null);
    loadPreview(slug)
      .then(module => { if (active) setLive({examples: module ? module.examples : [], preview: module && typeof module.meta.preview === 'function' ? module.meta.preview : null}); })
      .catch(() => { if (active) setLive({examples: [], preview: null}); });
    return () => { active = false; };
  }, [slug, previewAbove]);
  const note = previewAbove ? 'Shown full width under Live examples above.' : 'No live preview for this example.';
  const paired = pairExamples(examples, live?.examples ?? [], live?.preview ?? null);
  if (paired.length === 0) return null;
  return (
    <section className="example-blocks" aria-labelledby="examples-heading">
      <h2 id="examples-heading">Examples</h2>
      {paired.map(example => <ExampleBlock key={example.name} example={example} loading={live === null} note={note} />)}
    </section>
  );
}
