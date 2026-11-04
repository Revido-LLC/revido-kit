/** Minimal published metadata used by the component reference. */
export interface ComponentReference {
  component: string;
  slug: string;
  importPath?: string;
  isTypeOnly?: boolean;
}

export function componentImport(component: ComponentReference): string {
  const kind = component.isTypeOnly ? 'type ' : '';
  return `import ${kind}{ ${component.component} } from '${component.importPath ?? '@revido-llc/kit'}';`;
}

export function relatedComponentPath(name: string, components: readonly ComponentReference[]): string | undefined {
  const component = components.find(item => item.component === name);
  return component ? `/components/${component.slug}` : undefined;
}
