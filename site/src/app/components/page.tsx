import registry from '@revido-llc/kit/registry.json';
import {groupByCategory, toBrowseComponents} from '../../features/catalog/browse';
import {ComponentCard} from '../../features/catalog/component-card';

export default function ComponentsPage() {
  const components = toBrowseComponents(registry.components);
  const groups = groupByCategory(components);
  return (
    <main className="components-overview">
      <header className="components-intro">
        <h1>Components</h1>
        <p>{components.length} components, each with live examples and code you can copy.</p>
      </header>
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
    </main>
  );
}
