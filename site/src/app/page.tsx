import styles from '../features/home/home.module.css';
import {Hero} from '../features/home/hero';
import {AgentProof, ComponentWall, PullTheEdge, Start} from '../features/home/below';
// The looks of the parts in below.tsx: they are drawn before their code is there.
import '../features/home/wall/wall.module.css';
import '../features/home/proof/pull-the-edge.module.css';
import '../features/home/proof/agent-proof.module.css';
import '../features/home/proof/code-view.module.css';
import '../features/home/proof/start.module.css';
import {StructuredData} from '../features/seo/json-ld';
import {homeMetadata} from '../features/seo/metadata';
import {kitPackageJsonLd, webSiteJsonLd} from '../features/seo/structured-data';
import {toIndexComponents} from '../features/catalog/index-model';
import registry from '@revido/kit/registry.json';
import kitPackage from '@revido/kit/package.json';

export const metadata = homeMetadata();
const components = toIndexComponents(registry.components).filter(component => !component.isPart).length;

export default function HomePage() {
  return <main id="main-content" tabIndex={-1} className={styles.home}><StructuredData data={[webSiteJsonLd(), kitPackageJsonLd(kitPackage.version)]} /><Hero components={components} /><ComponentWall className={styles.wall} components={components} /><PullTheEdge className={styles.edge} /><AgentProof className={styles.proof} /><Start className={styles.start} version={kitPackage.version} /></main>;
}
