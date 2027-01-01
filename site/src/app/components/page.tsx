import {Page} from '@revido/kit';
import registry from '@revido/kit/registry.json';
import {ComponentsIndex} from '../../features/catalog/components-index';
import {toIndexComponents} from '../../features/catalog/index-model';
import {StructuredData} from '../../features/seo/json-ld';
import {componentsIndexMetadata} from '../../features/seo/metadata';
import {componentsIndexJsonLd} from '../../features/seo/structured-data';

const components = toIndexComponents(registry.components);
const wholeComponents = new Set(components.filter(component => !component.isPart).map(component => component.slug));
const counts = {components: wholeComponents.size, parts: components.length - wholeComponents.size};
export const metadata = componentsIndexMetadata(counts);

export default function ComponentsPage() {
  return <main id="main-content" tabIndex={-1}>
    <StructuredData data={componentsIndexJsonLd(registry.components.filter(entry => wholeComponents.has(entry.slug)))} />
    <Page><div className="components-overview">
      <header className="gallery-intro">
        <h1>Components</h1>
        <p>{counts.components} components and their {counts.parts} parts, grouped by what you want to do.</p>
      </header>
      <ComponentsIndex components={components} />
    </div></Page>
  </main>;
}
