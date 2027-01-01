import {Fragment} from 'react';
import {Icon} from '@revido/kit';
import {Check, X} from 'lucide-react';
import {LongList} from './long-list';
import {RegistryText} from './registry-text';

/** When this is the right component and when another one is, side by side. Other components in the text are links. */
export function UseCases({component, use, avoid, pathOf}: {component: string; use: readonly string[]; avoid: readonly string[]; pathOf: (name: string) => string | undefined}) {
  const text = (item: string) => <span><RegistryText pathOf={pathOf}>{item}</RegistryText></span>;
  return <section id="when-to-use" aria-labelledby="when-to-use-heading" className="doc-section">
    <h2 id="when-to-use-heading">When to use</h2>
    <div className="use-cases">
      <div data-kind="use">
        <h3>Use {component} for</h3>
        <LongList label={`when to use ${component}`} items={use.map(item => <Fragment key={item}><Icon as={Check} tone="success" />{text(item)}</Fragment>)} />
      </div>
      {avoid.length > 0 ? <div data-kind="avoid">
        <h3>Use something else for</h3>
        <LongList label={`when to use something else than ${component}`} items={avoid.map(item => <Fragment key={item}><Icon as={X} tone="secondary" />{text(item)}</Fragment>)} />
      </div> : null}
    </div>
  </section>;
}
