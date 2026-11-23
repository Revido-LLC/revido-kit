import {Icon, Link, Page, Prose} from '@revido-llc/kit';
import {ArrowUpRight} from 'lucide-react';
import { notFound } from 'next/navigation';
import registry from '@revido-llc/kit/registry.json';
import '../../../features/catalog/component-detail.css';
import { ComponentPreview } from '../../../features/examples/component-preview';
import { revDraftSlugs } from '../../../features/examples/rev-draft-slugs';
import { neighbors, toBrowseComponents } from '../../../features/catalog/browse';
import { componentImport, relatedComponentPath } from '../../../features/catalog/documentation';
import { AgentMenu } from '../../../features/catalog/agent-menu';
import { ComponentHeader } from '../../../features/catalog/component-header';
import { ExampleBlocks } from '../../../features/catalog/example-blocks';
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
  const browse = toBrowseComponents(registry.components);
  const around = neighbors(browse, slug);
  const recipe = component.examples.find(example => 'recipe' in example && typeof example.recipe === 'string');
  const parent = 'composedWith' in component ? String(component.composedWith) : undefined;
  const parentPath = parent && relatedComponentPath(parent, registry.components);
  return <main id="main-content" tabIndex={-1} className="component-detail">
    <Page>
      <ComponentHeader
        component={browse.find(item => item.slug === slug)!}
        prev={around?.prev ?? null}
        next={around?.next ?? null}
        actions={<AgentMenu slug={slug} name={component.component} description={component.description} importLine={componentImport(component)} example={recipe && 'recipe' in recipe ? {name: recipe.name, code: String(recipe.recipe)} : undefined} />}
      />
      {parent && parentPath ? <Prose><p>See <Link href={parentPath}>{parent}</Link> for the complete composition.</p></Prose>
        : (component.hasPreview || revDraftSlugs.has(slug)) && <ComponentPreview slug={slug}/>}
      <ExampleBlocks slug={slug} previewAbove={revDraftSlugs.has(slug)} examples={component.examples.map(example => ({ name: example.name, description: 'description' in example && example.description ? String(example.description) : undefined, code: 'recipe' in example ? String(example.recipe) : example.code, runnable: 'recipe' in example }))} />
      <Prose>
        <h2>When to use</h2><ul>{component.whenToUse.map(item => <li key={item}>{item}</li>)}</ul>
        {component.whenNotToUse.length > 0 && <><h2>Consider an alternative</h2><ul>{component.whenNotToUse.map(item => <li key={item}>{item}</li>)}</ul></>}
        <h2>Import</h2><pre><code>{componentImport(component)}</code></pre>
        {component.keyboard.length > 0 && <><h2>Keyboard interaction</h2><ul>{component.keyboard.map(item => <li key={item}>{item}</li>)}</ul></>}
        {component.props.length > 0 && <><h2>Props</h2><p>Props documented by the Kit. Refer to the TypeScript types for the complete interface, including inherited props.</p><PropsTable rows={component.props.map(prop => ({id:prop.name,name:prop.name+(prop.required?' (required)':''),type:prop.type,defaultValue:'default' in prop && prop.default != null ? String(prop.default) : '—',description:'description' in prop ? String(prop.description ?? '') : ''}))} /></>}
        {component.subcomponents.length > 0 && <><h2>Related exports</h2><p>{component.subcomponents.join(', ')}</p></>}
        {related.length > 0 && <><h2>Related components</h2><ul>{related.map(item => <li key={item.name}>{item.path ? <Link href={item.path}>{item.name} <Icon as={ArrowUpRight} size="sm" /></Link> : item.name}</li>)}</ul></>}
      </Prose>
    </Page>
  </main>;
}
