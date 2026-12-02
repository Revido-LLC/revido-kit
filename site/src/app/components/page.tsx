import {Page, PageHeader} from '@revido/kit';
import registry from '@revido/kit/registry.json';
import {ComponentsIndex} from '../../features/catalog/components-index';
import {toIndexComponents} from '../../features/catalog/index-model';

export default function ComponentsPage() {
  const components = toIndexComponents(registry.components);
  const parts = components.filter(component => component.isPart).length;
  return (
    <main id="main-content" tabIndex={-1} className="components-overview">
      <Page>
        <PageHeader className="components-intro" title="Components" description={`${components.length - parts} components, ${parts} parts, made to be composed.`} />
        <ComponentsIndex components={components} />
      </Page>
    </main>
  );
}
