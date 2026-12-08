import {BuilderWorkspace} from '../../features/studio/builder-workspace';
import {StructuredData} from '../../features/seo/json-ld';
import {pageMetadata} from '../../features/seo/metadata';
import {breadcrumbJsonLd, builderJsonLd} from '../../features/seo/structured-data';

export const metadata = pageMetadata({path: '/build', title: 'Builder — make a React page by chatting', description: 'Describe a page and the builder composes it from Revido Kit components. Adjust it in conversation, then copy the React code or share a link.', card: 'build'});

export default function BuildPage() {
  return <><StructuredData data={[builderJsonLd(), breadcrumbJsonLd([{name: 'Builder', path: '/build'}])]} /><BuilderWorkspace /></>;
}
