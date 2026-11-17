import {Card, Icon, Link, Prose} from '@revido-llc/kit';
import {ArrowLeft, ArrowUpRight} from 'lucide-react';
import { notFound } from 'next/navigation';
import registry from '@revido-llc/kit/registry.json';
import { ComponentPreview } from '../../../features/examples/component-preview';
import { componentImport, relatedComponentPath } from '../../../features/catalog/documentation';
import { PropsTable } from '../../../features/catalog/props-table';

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
    <Link href="/components" className="document-back"><Icon as={ArrowLeft} size="sm" /> All components</Link>
    <div className="document-head"><span>{component.category} / {component.status}</span><h1>{component.component}</h1><p>{component.description}</p></div>
    <Card className="doc-panel" padding="lg">
      <ComponentPreview slug={slug}/>
      <Prose>
      <h2>When to use</h2><ul>{component.whenToUse.map(item => <li key={item}>{item}</li>)}</ul>
      {component.whenNotToUse.length > 0 && <><h2>Consider an alternative</h2><ul>{component.whenNotToUse.map(item => <li key={item}>{item}</li>)}</ul></>}
      <h2>Import</h2><pre><code>{componentImport(component)}</code></pre>
      {component.keyboard.length > 0 && <><h2>Keyboard interaction</h2><ul>{component.keyboard.map(item => <li key={item}>{item}</li>)}</ul></>}
      {component.props.length > 0 && <><h2>Props</h2><p>Props documented by the Kit. Refer to the TypeScript types for the complete interface, including inherited props.</p><PropsTable rows={component.props.map(prop => ({id:prop.name,name:prop.name+(prop.required?' (required)':''),type:prop.type,defaultValue:'default' in prop && prop.default != null ? String(prop.default) : '—',description:'description' in prop ? String(prop.description ?? '') : ''}))} /></>}
      {component.subcomponents.length > 0 && <><h2>Related exports</h2><p>{component.subcomponents.join(', ')}</p></>}
      <h2>Examples</h2>{component.examples.map(example => <section key={example.name}><h3>{example.name}</h3>{'description' in example && example.description && <p>{example.description}</p>}<pre><code>{example.code}</code></pre></section>)}
      {related.length > 0 && <><h2>Related components</h2><ul>{related.map(item => <li key={item.name}>{item.path ? <Link href={item.path}>{item.name} <Icon as={ArrowUpRight} size="sm" /></Link> : item.name}</li>)}</ul></>}
      </Prose>
    </Card>
  </main>;
}
