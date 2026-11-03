import { notFound } from 'next/navigation';
import registry from '@revido-llc/kit/registry.json';
import { ComponentPreview } from '../../../features/examples/component-preview';
import { componentImport, relatedComponentPath } from '../../../features/catalog/documentation';
import styles from './reference.module.css';

export const dynamicParams = false;
export function generateStaticParams() {
  return registry.components.map(component => ({ slug: component.slug }));
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const component = registry.components.find(item => item.slug === slug);
  if (!component) notFound();
  const related = component.related.map(name => ({ name, path: relatedComponentPath(name, registry.components) }));
  return <main className="document">
    <a href="/components" className="document-back">← All components</a>
    <div className="document-head"><span>{component.category} / {component.status}</span><h1>{component.component}</h1><p>{component.description}</p></div>
    <div className="doc-panel">
      <ComponentPreview slug={slug}/>
      <h2>When to use</h2><ul>{component.whenToUse.map(item => <li key={item}>{item}</li>)}</ul>
      {component.whenNotToUse.length > 0 && <><h2>Consider an alternative</h2><ul>{component.whenNotToUse.map(item => <li key={item}>{item}</li>)}</ul></>}
      <h2>Import</h2><pre><code>{componentImport(component)}</code></pre>
      {component.keyboard.length > 0 && <><h2>Keyboard interaction</h2><ul>{component.keyboard.map(item => <li key={item}>{item}</li>)}</ul></>}
      {component.props.length > 0 && <><h2>Props</h2><p>Props documented by the Kit. Refer to the TypeScript types for the complete interface, including inherited props.</p><div className={styles.tableScroll}><table className={styles.table}><thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead><tbody>{component.props.map(prop => <tr key={prop.name}><th scope="row"><code>{prop.name}</code>{prop.required && <span> (required)</span>}</th><td><code>{prop.type}</code></td><td><code>{'default' in prop && prop.default != null ? String(prop.default) : '—'}</code></td><td>{'description' in prop ? prop.description : ''}</td></tr>)}</tbody></table></div></>}
      {component.subcomponents.length > 0 && <><h2>Related exports</h2><p>{component.subcomponents.join(', ')}</p></>}
      <h2>Examples</h2>{component.examples.map(example => <section key={example.name}><h3>{example.name}</h3>{'description' in example && example.description && <p>{example.description}</p>}<pre><code>{example.code}</code></pre></section>)}
      {related.length > 0 && <><h2>Related components</h2><ul>{related.map(item => <li key={item.name}>{item.path ? <a className="text-link" href={item.path}>{item.name} ↗</a> : item.name}</li>)}</ul></>}
    </div>
  </main>;
}
