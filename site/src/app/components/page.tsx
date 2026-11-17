import {Icon, Link} from '@revido-llc/kit';
import {ArrowLeft} from 'lucide-react';
import registry from '@revido-llc/kit/registry.json';
import { ComponentCatalog } from '../../features/catalog/component-catalog';

export default function ComponentsPage() {
  const components = registry.components.map(({ slug, component, category, description }) => ({ slug, component, category, description }));
  return <main className="document"><Link href="/" className="document-back"><Icon as={ArrowLeft} size="sm" /> Revido Kit</Link><div className="document-head"><span>THE KIT / COMPONENTS</span><h1>Made to fit together.</h1><p>Explore the components and patterns behind Revido Kit.</p></div><ComponentCatalog components={components}/></main>;
}
