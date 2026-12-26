'use client';

import {Avatar, Badge, Button, Card, Icon, Link, StatCard} from '@revido/kit';
import {ArrowUpRight} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {AssistantMark} from '../brand/assistant-mark';
import {useStudio} from '../studio/provider';
import {starterGallery, type StudioSeed} from '../studio/starters';
import {inspirationOf, workflowExamples} from './workflow-examples';
import styles from '../../app/examples/examples.module.css';

/** The examples index body. A client component (it starts builder sessions); app/examples/page.tsx adds metadata and structured data. */
export function ExamplesIndex(){
  const router=useRouter();
  const {startFresh}=useStudio();
  function start(seed:StudioSeed){startFresh(seed);router.push('/build')}
  return <main id="main-content" tabIndex={-1} className={styles.page}>
    <header className={styles.intro}>
      <h1>Good ideas.<br/><span>A head start.</span></h1>
      <p>Try a working React workflow with sample data, or start with an example in the builder.</p>
    </header>
    <section className={styles.workflowList} aria-labelledby="workflow-list-title">
      <h2 id="workflow-list-title">Run a workflow.</h2>
      <div className={styles.workflowLinks}>
        {workflowExamples.map(example => <Card key={example.slug} padding="none" className={styles.workflowCard}>
          <p>{inspirationOf(example) ? `Inspired by ${inspirationOf(example)}` : 'Whole app screen'}</p>
          <h3>{example.title}</h3>
          <p>{example.description}</p>
          <Button href={`/examples/${example.slug}`} variant="outline" shape="control">Try {example.title.toLowerCase()} <Icon as={ArrowUpRight} size="sm" /></Button>
        </Card>)}
      </div>
    </section>
    <div className={styles.gallery}>
      {starterGallery.map(example=><article className={styles.example} key={example.id}>
        <div className={styles.exampleInfo}><div><h2>{example.title}</h2><p>{example.description}</p></div><Button variant="outline" shape="control" onPress={()=>start(example.id)} aria-label={`Start with ${example.title}`}>Use example <Icon as={ArrowUpRight} size="sm" /></Button></div>
        <div className={`site-grid ${styles.canvas} ${styles[example.id]}`}>
          <Card className={styles.window} aria-label={`${example.title} example preview`}>
            <div className={styles.windowBar}><span><AssistantMark size="md" /> {example.category}</span><Badge size="sm" tone="neutral">Sample data</Badge></div>
            <div className={styles.previewBody}>
              <p className={styles.previewTitle}>{example.title}</p>
              <StatCard label={example.metric} value={example.value} detail={example.detail}/>
              <div className={styles.previewList}>
                <strong>{example.id==='billing'?'Recent invoices':example.id==='clients'?'Your clients':'Project tasks'}</strong>
                <ul>{example.rows.map(([name,status])=><li className={styles.row} key={name}><Avatar name={name} shape="company" size="sm"/><strong>{name}</strong><Badge size="sm" tone={status==='Paid'||status==='Done'?'success':status==='In progress'?'primary':'neutral'}>{status}</Badge></li>)}</ul>
              </div>
            </div>
          </Card>
        </div>
      </article>)}
    </div>
    <div className={styles.bottom}><h2>Build from components.</h2><Link href="/components">Explore the components <Icon as={ArrowUpRight} size="sm" /></Link></div>
  </main>
}
