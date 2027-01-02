'use client';

import {startTransition, useEffect, useState, type ComponentType, type CSSProperties} from 'react';
import {Button, Icon, KitThemeScope, SegmentedControl} from '@revido/kit';
import {ArrowRight, CalendarDays, Flower2, Landmark, Rocket, type LucideIcon} from 'lucide-react';
import '../playground/font-files';
import {APPS, type AppId} from './apps/looks';
import type {ProjectsApp as ProjectsAppType} from './apps/projects-app';
import {SET_UP} from '../docs/commands';
import {atRest} from '../loading/at-rest';
import {lazyPart} from '../loading/lazy-part';
import {LoadBoundary} from '../loading/load-boundary';
import {nearPart} from '../loading/near-part';
import {InstallCommand} from './install-command';
import styles from './hero.module.css';

// The first app is drawn in the page and goes live in a step of its own, so the headline and the switch answer first.
const ProjectsApp = nearPart(
  () => import('./apps/projects-app').then(part => part.ProjectsApp),
  () => typeof window === 'undefined' ? (require('./apps/projects-app') as {ProjectsApp: typeof ProjectsAppType}).ProjectsApp : null,
  {isFirst: true},
);
// The others load once the page is at rest, or when somebody reaches for the switch.
const loadClinic = () => import('./apps/clinic-app').then(part => part.ClinicApp);
const loadFinance = () => import('./apps/finance-app').then(part => part.FinanceApp);
const loadSupport = () => import('./apps/support-app').then(part => part.SupportApp);
const loadAll = () => {for (const load of [loadClinic, loadFinance, loadSupport]) load().catch(() => undefined);};
const SCREENS: Record<AppId, ComponentType> = {projects: () => <ProjectsApp className={styles.first} />, clinic: lazyPart(loadClinic), finance: lazyPart(loadFinance), support: lazyPart(loadSupport)};
const ICONS: Record<AppId, LucideIcon> = {projects: Rocket, clinic: CalendarDays, finance: Landmark, support: Flower2};
const NAMES = APPS.map(({id, label}) => ({value: id, label}));
const OPTIONS = APPS.map(({id, label}) => ({value: id, label, leading: {kind: 'icon' as const, icon: <Icon as={ICONS[id]} tone="inherit" />}}));

export function Hero({components}: {components: number}) {
  // The switch answers at once; the stage and the app follow together as soon as the app is there. A transition keeps the
  // old app on screen until then, so there is no Suspense boundary: it would also hide the first app from people without scripts.
  const [chosen, setChosen] = useState<AppId>('projects');
  const [id, setId] = useState<AppId>('projects');
  const show = (next: AppId) => {setChosen(next); startTransition(() => setId(next));};
  const app = APPS.find(item => item.id === id)!;
  const Screen = SCREENS[id];
  useEffect(() => atRest(loadAll), []);
  return <section className={styles.hero} aria-labelledby="home-title">
    <div className={styles.intro}>
      <h1 id="home-title">One kit.<br />Any kind of app.</h1>
      <div className={styles.pitch}>
        <p>{components} React components that fit together. Choose your colors, corners and font once, and every screen follows.</p>
        <div className={styles.actions}>
          <Button size="lg" href="/docs">Get started<Icon as={ArrowRight} className="rtl:-scale-x-100" /></Button>
          <Button size="lg" variant="outline" href="/components">Browse components</Button>
        </div>
      </div>
    </div>
    <div className={styles.bleed}><div className={styles.stage} style={{'--stage': app.stage, '--stage-ink': app.ink} as CSSProperties}>
      <KitThemeScope theme={app.theme} className={styles.scope}>
        <div className={styles.switch} onPointerEnter={loadAll} onFocus={loadAll}>
          <div className={styles.wide}><SegmentedControl aria-label="Sample app" size="lg" value={chosen} onChange={show} options={OPTIONS} /></div>
          {/* A phone has no room for the icons: without them all four names are in view. */}
          <div className={styles.narrow}><SegmentedControl aria-label="Sample app" size="lg" value={chosen} onChange={show} options={NAMES} /></div>
          <div className={styles.tiny}><SegmentedControl aria-label="Sample app" size="sm" value={chosen} onChange={show} options={NAMES} /></div>
        </div>
        <div key={id} className={styles.window} role="group" aria-label={`${app.label}, a sample app you can use`}><LoadBoundary><Screen /></LoadBoundary></div>
      </KitThemeScope>
      <div className={styles.recipe}>
        <p>Same components, another theme: <strong>{app.facts.join(', ')}</strong></p>
        <InstallCommand commands={[SET_UP.npm]} label="Copy the setup command" />
      </div>
    </div></div>
  </section>;
}
