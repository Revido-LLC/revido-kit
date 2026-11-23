'use client';
import {useEffect, useState} from 'react';
import {Button, KitProvider, Tab, TabList, TabPanel, Tabs} from '@revido-llc/kit';
import {loadPreview} from '../examples/load-preview';
import {PreviewBoundary} from './preview-boundary';
import {ACTS_ON_MOUNT} from './preview-policy';
import {pairExamples, type LiveExample, type PairedExample, type RegistryExample} from './pair-examples';

type Live = LiveExample[];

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
    <pre><code>{example.code}</code></pre>
  </div>;
  return (
    <section data-example-block data-example-loading={loading && !previewAbove ? '' : undefined} aria-label={example.name} className="example-block">
      <div className="example-block-head">
        <h3>{example.name}</h3>
        {example.description && <p>{example.description}</p>}
      </div>
      {withPreview ? <Tabs defaultSelectedKey="preview">
        <TabList aria-label={`${example.name} view`}>
          <Tab id="preview">Preview</Tab>
          <Tab id="code">Code</Tab>
        </TabList>
        <TabPanel id="preview">
          <div className="example-canvas">
            {example.render
              ? started
                ? <KitProvider><PreviewBoundary fallback={<p className="example-note">This example could not be rendered. The code is still available.</p>}>{example.render()}</PreviewBoundary></KitProvider>
                : <div className="example-ondemand">
                    <p className="example-note">This example opens a dialog or takes focus as soon as it runs, so it starts when you ask.</p>
                    <Button variant="outline" size="sm" onPress={() => setStarted(true)}>Show live preview</Button>
                  </div>
              : <p className="example-note">Loading preview…</p>}
          </div>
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
export function ExampleBlocks({slug, examples, previewAbove = false}: {slug: string; examples: readonly RegistryExample[]; previewAbove?: boolean}) {
  const [live, setLive] = useState<Live | null>(null);
  useEffect(() => {
    if (previewAbove) { setLive([]); return; }
    let active = true;
    setLive(null);
    loadPreview(slug)
      .then(module => { if (active) setLive(module?.examples ?? []); })
      .catch(() => { if (active) setLive([]); });
    return () => { active = false; };
  }, [slug, previewAbove]);
  const paired = pairExamples(examples, live ?? []);
  if (paired.length === 0) return null;
  return (
    <section className="example-blocks" aria-labelledby="examples-heading">
      <h2 id="examples-heading">Examples</h2>
      {paired.map(example => <ExampleBlock key={example.name} example={example} loading={live === null} onDemand={ACTS_ON_MOUNT.has(slug)} previewAbove={previewAbove} />)}
    </section>
  );
}
