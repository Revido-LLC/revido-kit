import {Page, PageHeader} from '@revido-llc/kit';
import registry from '@revido-llc/kit/registry.json';
import {groupByCategory, toBrowseComponents} from '../../features/catalog/browse';
import {ComponentCard} from '../../features/catalog/component-card';

export default function ComponentsPage() {
  const components = toBrowseComponents(registry.components);
  const groups = groupByCategory(components);
  return (
    <main id="main-content" tabIndex={-1} className="components-overview">
      <Page>
        <PageHeader className="components-intro" title="Components" description={`${components.length} components with usage examples and API reference.`} />
        {groups.map(group => (
          <section key={group.category} aria-labelledby={`category-${group.category}`} className="components-category">
            <div className="components-category-head">
              <h2 id={`category-${group.category}`}>{group.label}</h2>
              <span>{group.components.length}</span>
            </div>
            <div className="components-grid">
              {group.components.map(component => <ComponentCard key={component.slug} component={component} />)}
            </div>
          </section>
        ))}
      </Page>
    </main>
  );
}
