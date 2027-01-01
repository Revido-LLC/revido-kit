import {Hero} from '../features/home/hero';
import {ComponentWall} from '../features/home/wall/component-wall';
import {StructuredData} from '../features/seo/json-ld';
import {homeMetadata} from '../features/seo/metadata';
import {kitPackageJsonLd, webSiteJsonLd} from '../features/seo/structured-data';
import {toIndexComponents} from '../features/catalog/index-model';
import registry from '@revido/kit/registry.json';
import kitPackage from '@revido/kit/package.json';

export const metadata = homeMetadata();
const components = toIndexComponents(registry.components).filter(component => !component.isPart).length;

export default function HomePage() {
  return <main id="main-content" tabIndex={-1}><StructuredData data={[webSiteJsonLd(), kitPackageJsonLd(kitPackage.version)]} /><Hero components={components} /><ComponentWall components={components} /></main>;
}
