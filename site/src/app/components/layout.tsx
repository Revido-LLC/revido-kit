import registry from '@revido/kit/registry.json';
import {toIndexComponents} from '../../features/catalog/index-model';
import {ComponentsShell} from '../../features/catalog/components-sidebar';

export default function ComponentsLayout({children}: {children: React.ReactNode}) {
  return <ComponentsShell components={toIndexComponents(registry.components)}>{children}</ComponentsShell>;
}
