import {Page, PageHeader} from '@revido/kit';
import registry from '@revido/kit/registry.json';
import {ComponentsIndex} from '../../features/catalog/components-index';
import {toIndexComponents} from '../../features/catalog/index-model';
import {StructuredData} from '../../features/seo/json-ld';
import {componentsIndexMetadata} from '../../features/seo/metadata';
import {componentsIndexJsonLd} from '../../features/seo/structured-data';

const indexComponents = toIndexComponents(registry.components);
const partCount = indexComponents.filter(component => component.isPart).length;
const wholeComponents = new Set(indexComponents.filter(component => !component.isPart).map(component => component.slug));
export const metadata = componentsIndexMetadata({components: indexComponents.length - partCount, parts: partCount});

export default function ComponentsPage() {
  const components = indexComponents;
  const parts = partCount;
  return (
    <main id="main-content" tabIndex={-1} className="components-overview">
      <StructuredData data={componentsIndexJsonLd(registry.components.filter(entry => wholeComponents.has(entry.slug)))} />
      <Page>
        <PageHeader className="components-intro" title="Components" description={`${components.length - parts} components, ${parts} parts, made to be composed.`} />
        <ComponentsIndex components={components} />
      </Page>
    </main>
  );
}
