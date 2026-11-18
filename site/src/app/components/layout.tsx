import registry from '@revido-llc/kit/registry.json';
import {toBrowseComponents} from '../../features/catalog/browse';
import {ComponentsShell} from '../../features/catalog/components-sidebar';

export default function ComponentsLayout({children}: {children: React.ReactNode}) {
  return <ComponentsShell components={toBrowseComponents(registry.components)}>{children}</ComponentsShell>;
}
