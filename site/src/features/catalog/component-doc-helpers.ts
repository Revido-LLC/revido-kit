/** A prop as the registry documents it: Kit's own prop, an inherited React Aria prop, or a plain DOM attribute. */
export interface PropDoc {
  name: string;
  type?: string;
  required?: boolean;
  default?: unknown;
  description?: string;
  /** Where the prop comes from: `kit`, `react-aria` or `dom`. Unknown values group with the Kit props. */
  source?: string;
}

export interface GroupedProps {
  kit: PropDoc[];
  reactAria: PropDoc[];
  dom: PropDoc[];
}

const isElementName = (name: string) => /^[A-Z][A-Za-z0-9]*$/.test(name);

/**
 * A minimal JSX skeleton for a component's anatomy: the root wrapping one line per exported part. Part names that are
 * not JSX elements (hooks, types, lowercase exports) and repeats are left out; with nothing left the root stands alone.
 */
export function buildCompositionSkeleton(componentName: string, subcomponents: readonly string[]): string {
  const parts = [...new Set(subcomponents)].filter(name => name !== componentName && isElementName(name));
  if (parts.length === 0) return `<${componentName} />`;
  return [`<${componentName}>`, ...parts.map(name => `  <${name} />`), `</${componentName}>`].join('\n');
}

/** Props split by where they come from, each group keeping the registry order. */
export function groupPropsBySource(props: readonly PropDoc[]): GroupedProps {
  const grouped: GroupedProps = {kit: [], reactAria: [], dom: []};
  for (const prop of props) {
    if (prop.source === 'react-aria') grouped.reactAria.push(prop);
    else if (prop.source === 'dom') grouped.dom.push(prop);
    else grouped.kit.push(prop);
  }
  return grouped;
}
