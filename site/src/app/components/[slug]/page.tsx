import {Icon, Link, Page, Prose} from '@revido/kit';
import {ArrowUpRight} from 'lucide-react';
import { notFound } from 'next/navigation';
import registry from '@revido/kit/registry.json';
import '../../../features/catalog/component-detail.css';
import { ComponentPreview } from '../../../features/examples/component-preview';
import { revDraftSlugs } from '../../../features/examples/rev-draft-slugs';
import { examplesUsing } from '../../../features/examples/workflow-examples';
import { jobNeighbors, toIndexComponents } from '../../../features/catalog/index-model';
import { componentImport, relatedComponentPath } from '../../../features/catalog/documentation';
import { AgentMenu } from '../../../features/catalog/agent-menu';
import { ComponentHeader } from '../../../features/catalog/component-header';
import { buildCompositionSkeleton, groupPropsBySource } from '../../../features/catalog/component-doc-helpers';
import { ExampleBlocks, type PreviewControls } from '../../../features/catalog/example-blocks';
import type { PreviewPolicy } from '../../../features/catalog/preview-policy';
import { CodeBlock } from '../../../features/catalog/code-block';
import { RegistryText } from '../../../features/catalog/registry-text';
import { PropsTable } from '../../../features/catalog/props-table';
import { StructuredData } from '../../../features/seo/json-ld';
import { componentDescription, componentMetadata } from '../../../features/seo/metadata';
import { breadcrumbJsonLd, componentPageJsonLd } from '../../../features/seo/structured-data';

type RegistryComponent = (typeof registry.components)[number];

/** What the meta description and the structured data both describe the page from. */
function snippetSource(component: RegistryComponent) {
  return {
    component: component.component,
    description: component.description,
    docs: 'docs' in component ? component.docs : undefined,
    whenToUse: component.whenToUse,
    composedWith: 'composedWith' in component ? String(component.composedWith) : undefined,
  };
}

export const dynamicParams = false;
export function generateStaticParams() {
  return registry.components.map(component => ({ slug: component.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const component = registry.components.find(item => item.slug === slug);
  return component ? componentMetadata({ slug, ...snippetSource(component) }) : {};
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const component = registry.components.find(item => item.slug === slug);
  if (!component) notFound();
  const related = component.related.map(name => ({ name, path: relatedComponentPath(name, registry.components) }));
  const items = toIndexComponents(registry.components);
  const current = items.find(item => item.slug === slug)!;
  const around = jobNeighbors(items, slug);
  const recipe = component.examples.find(example => 'recipe' in example && typeof example.recipe === 'string');
  const parent = 'composedWith' in component ? String(component.composedWith) : undefined;
  const parentPath = parent && relatedComponentPath(parent, registry.components);
  const usedIn = examplesUsing(component.component);
  const previewPolicy = (component as { previewPolicy?: PreviewPolicy }).previewPolicy;
  const propGroups = groupPropsBySource(component.props);
  const propSections = [
    { label: 'Kit Props', rows: propGroups.kit },
    { label: 'React Aria Props', rows: propGroups.reactAria },
    { label: 'DOM Props', rows: propGroups.dom },
  ].filter(section => section.rows.length > 0);
  const hasStateAttributes = propGroups.reactAria.length > 0
    || component.props.some(prop => /^(is[A-Z]|on[A-Z]|data-|aria-)|^(disabled|selected|open|value|defaultValue)$/.test(prop.name));
  const anatomy = buildCompositionSkeleton(component.component, component.subcomponents);
  return <main id="main-content" tabIndex={-1} className="component-detail">
    <StructuredData data={[
      componentPageJsonLd({ slug, component: component.component, description: componentDescription(snippetSource(component)), parentName: parent }),
      breadcrumbJsonLd([{ name: 'Components', path: '/components' }, { name: component.component, path: `/components/${slug}` }]),
    ]} />
    <Page>
      <ComponentHeader
        component={current}
        prev={around?.prev ?? null}
        next={around?.next ?? null}
        actions={<AgentMenu slug={slug} name={component.component} description={component.description} importLine={componentImport(component)} example={recipe && 'recipe' in recipe ? {name: recipe.name, code: String(recipe.recipe)} : undefined} />}
      />
      {parent && parentPath ? <Prose><p>See <Link href={parentPath}>{parent}</Link> for the complete composition.</p></Prose>
        : (component.hasPreview || revDraftSlugs.has(slug)) && <ComponentPreview slug={slug}/>}
      <ExampleBlocks slug={slug} parentSlug={current.parent?.slug} component={component.component} controls={component.controls as unknown as PreviewControls} previewPolicy={previewPolicy} previewAbove={revDraftSlugs.has(slug)} examples={component.examples.map(example => ({ name: example.name, description: 'description' in example && example.description ? String(example.description) : undefined, code: 'recipe' in example ? String(example.recipe) : example.code, runnable: 'recipe' in example }))} />
      <Prose>
        <h2>When to use</h2><ul>{component.whenToUse.map(item => <li key={item}><RegistryText>{item}</RegistryText></li>)}</ul>
        {component.whenNotToUse.length > 0 && <><h2>Consider an alternative</h2><ul>{component.whenNotToUse.map(item => <li key={item}><RegistryText>{item}</RegistryText></li>)}</ul></>}
        {usedIn.length > 0 && <section aria-labelledby="used-in-examples" className="flex flex-col gap-2">
          <h2 id="used-in-examples">See it in a working example</h2>
          <ul>{usedIn.map(example => <li key={example.slug}><Link href={`/examples/${example.slug}`}>{example.title}</Link>: {example.description}</li>)}</ul>
        </section>}
        <h2>Import</h2><CodeBlock label="Import code">{componentImport(component)}</CodeBlock>
        {'sample' in component && typeof component.sample === 'string' && <><h2>Sample</h2><CodeBlock label="Sample code">{component.sample.trim()}</CodeBlock></>}
        {component.keyboard.length > 0 && <><h2>Keyboard interaction</h2><ul>{component.keyboard.map(item => <li key={item}><RegistryText>{item}</RegistryText></li>)}</ul></>}
        {anatomy.includes('\n') && <>
          <h2>Anatomy</h2>
          <p>Compose {component.component} from its exported parts.</p>
          <CodeBlock label="Anatomy code">{anatomy}</CodeBlock>
        </>}
        {propSections.length > 0 && <>
          <h2>Props</h2>
          <p>Props documented by the Kit. Refer to the TypeScript types for the complete interface, including inherited props.</p>
          {propSections.map(section => <section key={section.label}>
            <h3>{section.label}</h3>
            <PropsTable rows={section.rows.map(prop => ({id:prop.name,name:prop.name+(prop.required?' (required)':''),type:prop.type ?? '',defaultValue:prop.default != null ? String(prop.default) : '—',description:prop.description ?? ''}))} />
          </section>)}
        </>}
        {hasStateAttributes && <>
          <h2>State attributes (<code>data-*</code>)</h2>
          <p>Style states through the attributes React Aria sets on the element: <code>data-hovered</code>, <code>data-pressed</code>, <code>data-focus-visible</code>, <code>data-disabled</code>, <code>data-selected</code> and <code>data-open</code>, plus each part&apos;s <code>data-slot</code>.</p>
        </>}
        {component.subcomponents.length > 0 && <><h2>Related exports</h2><p>{component.subcomponents.join(', ')}</p></>}
        {related.length > 0 && <><h2>Related components</h2><ul>{related.map(item => <li key={item.name}>{item.path ? <Link href={item.path}>{item.name} <Icon as={ArrowUpRight} size="sm" /></Link> : item.name}</li>)}</ul></>}
      </Prose>
    </Page>
  </main>;
}
