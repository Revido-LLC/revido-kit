import {BuilderWorkspace} from '../features/studio/builder-workspace';
import {BrandHero} from '../features/home/brand-hero';
import {HomeSections} from '../features/home/home-sections';

export default function HomePage() {
  return <main id="main-content" tabIndex={-1}><BrandHero /><BuilderWorkspace home /><HomeSections /></main>;
}
