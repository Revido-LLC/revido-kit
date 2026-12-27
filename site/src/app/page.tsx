import {BuilderWorkspace} from '../features/studio/builder-workspace';
import {BrandHero} from '../features/home/brand-hero';
import {ColorsSection} from '../features/home/colors-section';
import {HomeSections} from '../features/home/home-sections';
import {RevosShowcase} from '../features/home/revos-showcase';
import {StructuredData} from '../features/seo/json-ld';
import {homeMetadata} from '../features/seo/metadata';
import {kitPackageJsonLd, webSiteJsonLd} from '../features/seo/structured-data';
import kitPackage from '@revido/kit/package.json';

export const metadata = homeMetadata();

export default function HomePage() {
  return <main id="main-content" tabIndex={-1}><StructuredData data={[webSiteJsonLd(), kitPackageJsonLd(kitPackage.version)]} /><RevosShowcase /><BrandHero /><ColorsSection /><BuilderWorkspace home /><HomeSections /></main>;
}
