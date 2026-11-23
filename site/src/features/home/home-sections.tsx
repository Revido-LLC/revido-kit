'use client';

import {Badge, Button, Card, Icon, Link} from '@revido-llc/kit';
import {ArrowRight, ArrowUpRight, Blocks, Bot, ClipboardList, Code2, LayoutDashboard, Package, Palette, Receipt, Users} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {useStudio} from '../studio/provider';
import {starterGallery} from '../studio/starters';
import {AgentWalkthrough} from './agent-walkthrough';
import {RevosShowcase} from './revos-showcase';
import styles from './home-sections.module.css';

const starterIcons = {projects: ClipboardList, clients: Users, billing: Receipt};

const benefits = [
  {title: 'Working interactions', description: 'Give people searchable tables, labelled forms, and drawers with keyboard support built in.', icon: Blocks},
  {title: 'One theme across the app', description: 'Set your brand colors, typography, and density once. Components share the same tokens in light and dark mode.', icon: Palette},
  {title: 'Guidance for coding agents', description: 'Hand your agent typed APIs, examples, and component guidance that ship with the installed Kit version.', icon: Bot},
];

const startingPoints = [
  {title: 'Build in your browser', description: 'Describe a page, refine it with chat, and download the React project when you’re ready.', label: 'Open the builder', href: '#builder', icon: LayoutDashboard},
  {title: 'Start with Next.js', description: 'Clone a public starter with a projects table, an edit drawer, and project checks.', label: 'Get the Next.js starter', href: 'https://github.com/Revido-LLC/revido-kit-starter-public', icon: Code2},
  {title: 'Add Kit to your app', description: 'Install from npm and wire up the styles and provider in your React project.', label: 'Set up Kit', href: '/docs', icon: Package},
  {title: 'Build with a coding agent', description: 'Use Kit’s component guidance in Codex, Claude Code, or Cursor.', label: 'Open the agent guide', href: '/docs#coding-agents', icon: Bot},
];


export function HomeSections() {
  const router = useRouter();
  const {startFresh} = useStudio();

  return <>
    <AgentWalkthrough />
    <section className={styles.examples} aria-labelledby="working-pages-title">
      <div className={styles.inner}>
        <header className={styles.sectionHead}>
          <div className={styles.intro}>
            <h2 id="working-pages-title">Start with a working page.</h2>
            <p>Open a starter with sample data, then tell the builder what you’d like to change.</p>
          </div>
          <Link href="/examples">Browse all examples <Icon as={ArrowRight} size="sm" /></Link>
        </header>
        <div className={styles.gallery}>
          {starterGallery.map(example => (
            <article key={example.id} className={styles.example}>
              <div className={styles.stage} data-example={example.id}>
                <Card className={styles.specimen} padding="sm">
                  <div className={styles.specimenMetric}>
                    <Icon as={starterIcons[example.id]} size="md" />
                    <div><span>{example.metric}</span><strong>{example.value}</strong></div>
                  </div>
                  <ul className={styles.rows}>
                    {example.rows.slice(0, 2).map(([name, status]) => (
                      <li key={name}>
                        <span>{name}</span>
                        <Badge size="sm" variant="soft" tone={status === 'Done' || status === 'Paid' || status === 'On track' ? 'success' : 'neutral'}>{status}</Badge>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
              <div className={styles.exampleInfo}>
                <h3>{example.title}</h3>
                <Button variant="outline" size="sm" shape="control" aria-label={`Start with ${example.title}`} onPress={() => {
                  startFresh(example.id);
                  router.push('/build');
                }}>
                  Use example <Icon as={ArrowUpRight} size="sm" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className={styles.benefits} aria-labelledby="kit-benefits-title">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <h2 id="kit-benefits-title">Build the whole workflow.</h2>
          <p>Use the same Kit from the first form to the app your team uses every day.</p>
        </header>
        <div className={styles.benefitList}>
          {benefits.map(benefit => <article className={styles.benefit} key={benefit.title}>
            <Icon as={benefit.icon} tone="primary" size="lg" />
            <div>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <RevosShowcase />

    <section className={styles.getStarted} id="get-started" aria-labelledby="get-started-title">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <h2 id="get-started-title">Get started with Kit.</h2>
          <p>Choose a starting point for your next React project.</p>
        </header>
        <div className={styles.paths}>
          {startingPoints.map(path => <Card key={path.title} className={styles.path} padding="none">
            <Icon as={path.icon} tone="primary" size="lg" />
            <div className={styles.pathCopy}>
              <h3>{path.title}</h3>
              <p>{path.description}</p>
            </div>
            <Button href={path.href} variant={path.href === '/docs' ? 'primary' : 'outline'} size="md" shape="control">
              {path.label} <Icon as={path.href.startsWith('http') ? ArrowUpRight : ArrowRight} size="sm" />
            </Button>
          </Card>)}
        </div>
      </div>
    </section>
  </>;
}
