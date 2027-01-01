'use client';

import type {CSSProperties, ReactNode} from 'react';
import {Avatar, Button, Icon, StatCard, Status, defineStatuses} from '@revido/kit';
import {ArrowRight} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {useStudio} from '../studio/provider';
import {starterGallery, type StudioSeed} from '../studio/starters';
import {AppPicture} from './app-picture';
import {SHOWCASE} from './showcase';
import {workflowExamples, type WorkflowSlug} from './workflow-examples';
import styles from '../../app/examples/examples.module.css';

const exampleOf = (slug: WorkflowSlug) => workflowExamples.find(example => example.slug === slug)!;

function Words({slug}: {slug: WorkflowSlug}) {
  const {title, description} = exampleOf(slug);
  return <div className={styles.words}>
    <h3>{title}</h3>
    <p>{description}</p>
    <Button href={`/examples/${slug}`} variant="outline" size="lg">Open {title.toLowerCase()}<Icon as={ArrowRight} className="rtl:-scale-x-100" /></Button>
  </div>;
}

/** A click on the picture opens the app too. The button says the same, so this one is for the mouse alone. */
function PictureLink({slug}: {slug: WorkflowSlug}) {
  const router = useRouter();
  return <div className={styles.over} aria-hidden onClick={() => router.push(`/examples/${slug}`)} />;
}

/** An app on its color, as wide as the page. */
function PosterTile({slug, layout}: {slug: WorkflowSlug; layout: 'below' | 'end' | 'start'}) {
  const {poster} = SHOWCASE[slug];
  return <article className={styles.poster} data-layout={layout} style={{'--stage': `var(--poster-${poster})`, '--stage-ink': `var(--poster-${poster}-ink)`} as CSSProperties}>
    <Words slug={slug} />
    <div className={styles.window}><AppPicture slug={slug} /><PictureLink slug={slug} /></div>
  </article>;
}

/** An app on the quiet stage, next to another one. */
function Tile({slug, wide}: {slug: WorkflowSlug; wide?: number}) {
  const {phone} = SHOWCASE[slug];
  return <article className={styles.tile}>
    <div className={styles.stage} data-phone={phone}><div className={phone ? styles.phone : styles.window}><AppPicture slug={slug} phone={phone} wide={wide} /><PictureLink slug={slug} /></div></div>
    <Words slug={slug} />
  </article>;
}

const Pair = ({wide, children}: {wide: 'start' | 'end' | 'none'; children: ReactNode}) => <div className={styles.pair} data-wide={wide}>{children}</div>;
const starterStatuses = defineStatuses({
  Done: {label: 'Done', tone: 'success'}, Paid: {label: 'Paid', tone: 'success'}, 'On track': {label: 'On track', tone: 'success'}, 'In progress': {label: 'In progress', tone: 'primary'},
  'In review': {label: 'In review', tone: 'neutral'}, Onboarding: {label: 'Onboarding', tone: 'neutral'}, Sent: {label: 'Sent', tone: 'neutral'}, Draft: {label: 'Draft', tone: 'neutral'},
});

/** The examples index body. A client component (it starts builder sessions); app/examples/page.tsx adds metadata and structured data. */
export function ExamplesIndex() {
  const router = useRouter();
  const {startFresh} = useStudio();
  const start = (seed: StudioSeed) => {startFresh(seed); router.push('/build');};
  return <main id="main-content" tabIndex={-1} className={styles.page}>
    <header className={styles.intro}>
      <h1>Whole apps, with all their code</h1>
      <p>Every screen here is a small working app. Use it, switch its theme, then copy the files into your project.</p>
    </header>
    <section className={styles.gallery} aria-labelledby="apps-title">
      <h2 id="apps-title" className="sr-only">Run an app</h2>
      <PosterTile slug="projects" layout="below" />
      <Pair wide="end"><Tile slug="delivery" /><Tile slug="inbox" wide={1120} /></Pair>
      <PosterTile slug="clinic" layout="end" />
      <Pair wide="start"><Tile slug="invoice-review" wide={1000} /><Tile slug="settings" wide={820} /></Pair>
      <PosterTile slug="finance" layout="start" />
      <Pair wide="none"><Tile slug="event-explorer" wide={980} /><Tile slug="monitor-settings" wide={980} /></Pair>
      <PosterTile slug="support" layout="end" />
    </section>
    <section className={styles.starters} aria-labelledby="starters-title">
      <header><h2 id="starters-title">Start with one page</h2><p>Open a page in the page builder, try it, and download it as a React project.</p></header>
      <div className={styles.starterList}>{starterGallery.map(example => <article key={example.id} className={styles.starter}>
        <div className={styles.starterPage} aria-hidden inert>
          <StatCard label={example.metric} value={example.value} detail={example.detail} />
          <ul>{example.rows.map(([name, status]) => <li key={name}><Avatar name={name} shape="company" size="lg" isDecorative /><span>{name}</span><Status of={starterStatuses} value={status} variant="badge" /></li>)}</ul>
        </div>
        <h3>{example.title}</h3>
        <p>{example.description}</p>
        <Button variant="outline" size="lg" onPress={() => start(example.id)}>Start with {example.title}</Button>
      </article>)}</div>
    </section>
    <section className={styles.more} aria-labelledby="more-title">
      <div><h2 id="more-title">Need only a part?</h2><p>Every screen above is made of the same components. Take the ones you need, one by one.</p></div>
      <Button size="lg" variant="outline" href="/components">Browse the components<Icon as={ArrowRight} className="rtl:-scale-x-100" /></Button>
    </section>
  </main>;
}
