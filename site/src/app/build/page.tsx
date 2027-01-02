import {BuilderWorkspace} from '../../features/studio/builder-workspace';
import {StructuredData} from '../../features/seo/json-ld';
import {pageMetadata} from '../../features/seo/metadata';
import {PAGE_BUILDER} from '../../features/seo/site';
import {breadcrumbJsonLd, builderJsonLd} from '../../features/seo/structured-data';

export const metadata = pageMetadata({path: '/build', title: `${PAGE_BUILDER.title} — a prompt for your coding agent`, description: PAGE_BUILDER.description, card: 'build'});

export default function BuildPage() {
  return <><StructuredData data={[builderJsonLd(), breadcrumbJsonLd([{name: PAGE_BUILDER.title, path: '/build'}])]} /><BuilderWorkspace /></>;
}
