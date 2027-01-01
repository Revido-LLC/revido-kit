import {Disclosure, Link, Page} from '@revido/kit';
import { notFound } from 'next/navigation';
import registry from '@revido/kit/registry.json';
import '../../../features/catalog/component-detail.css';
import { ComponentPreview } from '../../../features/examples/component-preview';
import { revDraftSlugs } from '../../../features/examples/rev-draft-slugs';
import { examplesUsing } from '../../../features/examples/workflow-examples';
import { jobNeighbors, toIndexComponents } from '../../../features/catalog/index-model';
import { componentImport, relatedComponentPath } from '../../../features/catalog/documentation';
import { AgentMenu } from '../../../features/catalog/agent-menu';
import { ComponentHeader, ComponentPager } from '../../../features/catalog/component-header';
import { anchor, elementParts, goodToKnow, groupPropsBySource, importStatement } from '../../../features/catalog/component-doc-helpers';
import { ExampleBlocks, type ExampleItem } from '../../../features/catalog/example-blocks';
import { halfWidth } from '../../../features/catalog/compact-examples';
import { SITE_STAGES } from '../../../features/catalog/site-stages';
import { isDrawnOnly } from '../../../features/catalog/stage-pictures';
import { SITE_EXAMPLES } from '../../../features/catalog/site-examples';
import { stageSamples } from '../../../features/catalog/stage-code';
import { importPathsFor } from '../../../features/catalog/import-paths';
import type { PreviewControls } from '../../../features/catalog/prop-controls';
import type { PreviewPolicy } from '../../../features/catalog/preview-policy';
import { CodeBlock, CopyCode } from '../../../features/catalog/code-block';
import { KeyboardTable } from '../../../features/catalog/keyboard-table';
import { exampleWords, plainLine, plainNotes, propHint, saysNothing } from '../../../features/catalog/plain-words';
import { OnThisPage, type PageSection } from '../../../features/catalog/on-this-page';
import { PropsTable } from '../../../features/catalog/props-table';
import { RegistryText } from '../../../features/catalog/registry-text';
import { RelatedComponents, type RelatedComponent } from '../../../features/catalog/related-components';
import { UseCases } from '../../../features/catalog/use-cases';
import { StructuredData } from '../../../features/seo/json-ld';
import { componentDescription, componentMetadata } from '../../../features/seo/metadata';
import { breadcrumbJsonLd, componentPageJsonLd } from '../../../features/seo/structured-data';

type RegistryComponent = (typeof registry.components)[number];

/** What the meta description and the structured data both describe the page from. */
function snippetSource(component: RegistryComponent) {
  return {
    component: component.component,
    // The same plain sentence the page starts with: somebody who finds it in a search reads that first.
    description: plainLine({ slug: component.slug, description: component.description, isPart: 'composedWith' in component }),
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
  const items = toIndexComponents(registry.components);
  const current = items.find(item => item.slug === slug)!;
  const around = jobNeighbors(items, slug);
  const importLine = componentImport(component);
  const ownStage = Object.hasOwn(SITE_STAGES, slug) ? SITE_STAGES[slug]! : undefined;
  const importPaths = importPathsFor(component, registry.components, ownStage ?? stageSamples(slug, component.controls as unknown as PreviewControls));
  // The names of other components inside a text lead to their pages.
  const pathOf = (name: string) => name === component.component ? undefined : relatedComponentPath(name, registry.components);

  const recipe = component.examples.find(example => 'recipe' in example && typeof example.recipe === 'string');
  // Code that is complete as it is, where no example of the registry is.
  const sample = 'sample' in component && typeof component.sample === 'string' ? { name: 'Complete code', description: 'Paste it into your app as it is.', code: component.sample.trim(), isCodeOnly: true } : undefined;
  const examples = component.examples.map((example, index): ExampleItem => ({
    name: example.name,
    description: exampleWords(example.description),
    code: 'recipe' in example ? String(example.recipe) : example.code,
    fullPage: revDraftSlugs.has(slug) ? `/preview/${slug}/${index}` : undefined,
  }));
  // With controls the stage is a playground. Without them it shows the first example, which then is not repeated below.
  // A map can only be drawn here, so there are no props to try.
  const controls = isDrawnOnly(slug) ? {} : component.controls as unknown as PreviewControls;
  const hasControls = Object.keys(controls).length > 0;
  // "ChatSystemNotice part" is the part without the thing it belongs to. The stage shows it in place.
  const shown = [...(hasControls ? examples : ownStage ? examples.filter(example => !example.name.endsWith(' part')) : examples.slice(1)), ...(SITE_EXAMPLES[slug] ? [SITE_EXAMPLES[slug]] : []), ...(sample ? [sample] : [])];
  const halves = halfWidth(slug, shown.map(example => example.name));
  const listed = shown.map((example, index): ExampleItem => ({ ...example, isHalf: halves[index] }));

  const propGroups = groupPropsBySource(component.props);
  const propSections = [
    { id: 'kit-props', label: 'From the Kit', rows: propGroups.kit },
    { id: 'react-aria-props', label: 'From React Aria', rows: propGroups.reactAria },
    { id: 'dom-props', label: 'From the browser', rows: propGroups.dom },
  ].filter(section => section.rows.length > 0);
  const hasStateAttributes = propGroups.reactAria.length > 0
    || component.props.some(prop => /^(is[A-Z]|on[A-Z]|data-|aria-)|^(disabled|selected|open|value|defaultValue)$/.test(prop.name));
  const parts = elementParts(component.component, component.subcomponents)
    .map(name => ({ name, entry: registry.components.find(item => item.component === name) }));
  const importAll = importStatement([component.component, ...parts.map(part => part.name)], importPaths[component.component] ?? '@revido/kit');
  const line = plainLine(current);
  // A few plain points for people. What the registry says stays in the page, folded, for who builds with it every day.
  const points = plainNotes(slug);
  const notesTitle = points.length > 0 ? 'Good to know' : 'Details';
  const controlNotes = Object.entries(controls).flatMap(([name, { description }]) => description && description !== propHint(slug, name) ? [{ name, description }] : []);
  const notes = goodToKnow(component.description, 'docs' in component ? component.docs : undefined, line).filter(note => !saysNothing(note));
  const hasNotes = points.length > 0 || notes.length > 0 || controlNotes.length > 0 || hasStateAttributes;
  const related = component.related.flatMap((name): RelatedComponent[] => {
    const item = items.find(candidate => candidate.component === name);
    return item ? [{ slug: item.slug, name: item.component, summary: plainLine(item), hasPreview: registry.components.some(entry => entry.slug === item.slug && entry.hasPreview), previewPolicy: item.previewPolicy, job: item.job, isPart: item.isPart }] : [];
  });
  const usedIn = examplesUsing(component.component);
  const sections: PageSection[] = [
    ...(listed.length > 0 ? [{ id: 'examples', label: 'Examples', items: listed.length > 1 ? listed.map(example => ({ id: anchor(example.name), label: example.name })) : undefined }] : []),
    { id: 'when-to-use', label: 'When to use' },
    ...(component.keyboard.length > 0 ? [{ id: 'keyboard', label: 'Keyboard' }] : []),
    ...(parts.length > 0 ? [{ id: 'anatomy', label: 'Anatomy' }] : []),
    ...(propSections.length > 0 ? [{ id: 'props', label: 'Props', items: propSections.length > 1 ? propSections.map(({ id, label }) => ({ id, label })) : undefined }] : []),
    ...(hasNotes ? [{ id: 'good-to-know', label: notesTitle }] : []),
    ...(related.length > 0 || usedIn.length > 0 ? [{ id: 'related', label: 'Related' }] : []),
  ];

  return <main id="main-content" tabIndex={-1} className="component-detail">
    <StructuredData data={[
      componentPageJsonLd({ slug, component: component.component, description: componentDescription(snippetSource(component)), parentName: current.parent?.name }),
      breadcrumbJsonLd([{ name: 'Components', path: '/components' }, { name: component.component, path: `/components/${slug}` }]),
    ]} />
    <Page>
      <ComponentHeader
        component={current}
        line={line}
        actions={<AgentMenu slug={slug} name={component.component} description={component.description} importLine={importLine} example={recipe && 'recipe' in recipe ? {name: recipe.name, code: String(recipe.recipe)} : sample} />}
      />
      <ComponentPreview
        slug={slug}
        parentSlug={current.parent?.slug}
        component={component.component}
        controls={controls}
        propNames={component.props.map(prop => prop.name)}
        propDefaults={Object.fromEntries(component.props.flatMap(prop => 'default' in prop && Object.hasOwn(controls, prop.name) ? [[prop.name, prop.default]] : []))}
        previewPolicy={(component as { previewPolicy?: PreviewPolicy }).previewPolicy}
        example={hasControls ? undefined : examples[0]}
        importLine={importLine}
        importPaths={importPaths}
      />
      <div className="component-body">
        <OnThisPage sections={sections} />
        <div className="component-sections">
          {listed.length > 0 && <section id="examples" aria-labelledby="examples-heading" className="doc-section example-blocks">
            <h2 id="examples-heading">Examples</h2>
            <ExampleBlocks slug={slug} parentSlug={current.parent?.slug} previewPolicy={(component as { previewPolicy?: PreviewPolicy }).previewPolicy} examples={listed} importLine={importLine} importPaths={importPaths} />
          </section>}
          <UseCases component={component.component} use={component.whenToUse} avoid={component.whenNotToUse} pathOf={pathOf} />
          {component.keyboard.length > 0 && <section id="keyboard" aria-labelledby="keyboard-heading" className="doc-section">
            <h2 id="keyboard-heading">Keyboard</h2>
            <KeyboardTable notes={component.keyboard} />
          </section>}
          {parts.length > 0 && <section id="anatomy" aria-labelledby="anatomy-heading" className="doc-section">
            <h2 id="anatomy-heading">Anatomy</h2>
            <p className="doc-section-lead">{component.component} comes with {parts.length === 1 ? 'one more part' : `${parts.length} more parts`}. Import only what you use.</p>
            <dl className="anatomy-parts">{parts.map(({ name, entry }) => <div key={name}>
              <dt>{entry ? <Link href={`/components/${entry.slug}`}>{name}</Link> : name}</dt>
              {entry && <dd><RegistryText links={false}>{plainLine({ ...entry, isPart: true })}</RegistryText></dd>}
            </div>)}</dl>
            <div className="example-code anatomy-import">
              <div className="example-code-tools"><span>Import</span><CopyCode code={importAll} /></div>
              <CodeBlock label="Import code">{importAll}</CodeBlock>
            </div>
          </section>}
          {propSections.length > 0 && <section id="props" aria-labelledby="props-heading" className="doc-section">
            <h2 id="props-heading">Props</h2>
            {propSections.map(section => <section key={section.id} id={section.id} className="props-group" aria-labelledby={propSections.length > 1 ? `${section.id}-heading` : undefined}>
              {propSections.length > 1 && <h3 id={`${section.id}-heading`}>{section.label}</h3>}
              <PropsTable label={propSections.length > 1 ? `Props ${section.label.toLowerCase().replace('kit', 'Kit').replace('react aria', 'React Aria')}` : 'Component props'} rows={section.rows} />
            </section>)}
          </section>}
          {hasNotes && <section id="good-to-know" aria-labelledby="good-to-know-heading" className="doc-section">
            <h2 id="good-to-know-heading">{notesTitle}</h2>
            {points.length > 0 && <ul className="doc-points">{points.map(point => <li key={point}><RegistryText pathOf={pathOf}>{point}</RegistryText></li>)}</ul>}
            {(notes.length > 0 || controlNotes.length > 0 || hasStateAttributes) && <Disclosure title="Details for coding agents" defaultExpanded={false} inset="none"><div className="doc-notes">
              {notes.map(note => {
                // "Navigation: …" names its subject first, so a reader can skip to it.
                const subject = /^[A-Z][\w ]{2,32}(?=: )/.exec(note)?.[0] ?? '';
                return <p key={note}>{subject && <strong>{subject}</strong>}<RegistryText pathOf={pathOf}>{note.slice(subject.length)}</RegistryText></p>;
              })}
              {controlNotes.map(({ name, description }) => <p key={name}><code>{name}</code>: <RegistryText pathOf={pathOf}>{description}</RegistryText></p>)}
              {hasStateAttributes && <p>To style a state, use the attributes on the element: <code>data-hovered</code>, <code>data-pressed</code>, <code>data-focus-visible</code>, <code>data-disabled</code>, <code>data-selected</code> and <code>data-open</code>. Each part also has a <code>data-slot</code>.</p>}
            </div></Disclosure>}
          </section>}
          {(related.length > 0 || usedIn.length > 0) && <section id="related" aria-labelledby="related-heading" className="doc-section">
            <h2 id="related-heading">Related</h2>
            {related.length > 0 && <RelatedComponents components={related} />}
            {usedIn.length > 0 && <div className="used-in">
              <h3 id="used-in-examples">See it in a working example</h3>
              <ul aria-labelledby="used-in-examples">{usedIn.map(example => <li key={example.slug}><Link href={`/examples/${example.slug}`}>{example.title}</Link><span>{example.description}</span></li>)}</ul>
            </div>}
          </section>}
          <ComponentPager prev={around?.prev ?? null} next={around?.next ?? null} />
        </div>
      </div>
    </Page>
  </main>;
}
