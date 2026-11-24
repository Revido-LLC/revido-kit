import {BuilderWorkspace} from '../features/studio/builder-workspace';
import {BrandHero} from '../features/home/brand-hero';
import {HomeSections} from '../features/home/home-sections';
import {RevosShowcase} from '../features/home/revos-showcase';

export default function HomePage() {
  return <main id="main-content" tabIndex={-1}><RevosShowcase /><BrandHero /><BuilderWorkspace home /><HomeSections /></main>;
}
