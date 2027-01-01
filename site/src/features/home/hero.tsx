'use client';

import {lazy, Suspense, useState, type ComponentType, type CSSProperties} from 'react';
import {Button, Icon, KitThemeScope, SegmentedControl} from '@revido/kit';
import {ArrowRight, CalendarDays, Flower2, Landmark, Rocket, type LucideIcon} from 'lucide-react';
import '../playground/font-files';
import {APPS, type AppId} from './apps/looks';
import {ProjectsApp} from './apps/projects-app';
import {InstallCommand} from './install-command';
import styles from './hero.module.css';

// The first app is in the page itself; the others load when somebody asks for them.
const SCREENS: Record<AppId, ComponentType> = {
  projects: ProjectsApp,
  clinic: lazy(() => import('./apps/clinic-app').then(({ClinicApp}) => ({default: ClinicApp}))),
  finance: lazy(() => import('./apps/finance-app').then(({FinanceApp}) => ({default: FinanceApp}))),
  support: lazy(() => import('./apps/support-app').then(({SupportApp}) => ({default: SupportApp}))),
};
const ICONS: Record<AppId, LucideIcon> = {projects: Rocket, clinic: CalendarDays, finance: Landmark, support: Flower2};
const OPTIONS = APPS.map(({id, label}) => ({value: id, label, leading: {kind: 'icon' as const, icon: <Icon as={ICONS[id]} tone="inherit" />}}));

export function Hero({components}: {components: number}) {
  const [id, setId] = useState<AppId>('projects');
  const app = APPS.find(item => item.id === id)!;
  const Screen = SCREENS[id];
  return <section className={styles.hero} aria-labelledby="home-title">
    <div className={styles.intro}>
      <h1 id="home-title">One kit.<br />Any kind of app.</h1>
      <div className={styles.pitch}>
        <p>{components} React components that fit together. Choose your colors, corners and font once, and every screen follows.</p>
        <div className={styles.actions}>
          <Button size="lg" href="/docs">Get started<Icon as={ArrowRight} /></Button>
          <Button size="lg" variant="outline" href="/components">Browse components</Button>
        </div>
      </div>
    </div>
    <div className={styles.stage} style={{'--stage': app.stage, '--stage-ink': app.ink} as CSSProperties}>
      <KitThemeScope theme={app.theme} className={styles.scope}>
        <div className={styles.switch}><SegmentedControl aria-label="Sample app" size="lg" value={id} onChange={setId} options={OPTIONS} /></div>
        <div key={id} className={styles.window} role="group" aria-label={`${app.label}, a sample app you can use`}>
          <Suspense fallback={null}><Screen /></Suspense>
        </div>
      </KitThemeScope>
      <div className={styles.recipe}>
        <p>Same components, another theme: <strong>{app.facts.join(', ')}</strong></p>
        <InstallCommand command="npx @revido/kit init" />
      </div>
    </div>
  </section>;
}
