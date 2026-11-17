'use client';

import {Avatar, Badge, Button, Card, Icon, Link, StatCard} from '@revido-llc/kit';
import {ArrowUpRight, Sparkles} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {useStudio} from '../../features/studio/provider';
import styles from './examples.module.css';

const examples = [
  {id:'projects',number:'01',title:'Project dashboard',category:'PROJECTS',description:'Keep the big picture and the next task in one place.',prompt:'Create a project dashboard with a heading, project count, task table, and a details drawer.',metric:'Projects in progress',value:'12',detail:'Across your workspace',rows:[['Website refresh','In progress'],['Client onboarding','In review'],['Brand guidelines','Planned']]},
  {id:'clients',number:'02',title:'Client overview',category:'CLIENTS',description:'Give every relationship a clear, useful home.',prompt:'Create a client overview with a client summary and a details drawer.',metric:'Active clients',value:'28',detail:'4 added this month',rows:[['Northstar Studio','Active'],['Goodland Co.','Active'],['Fable & Field','Onboarding']]},
  {id:'billing',number:'03',title:'Billing overview',category:'FINANCE',description:'Bring invoices and revenue into focus at a glance.',prompt:'Create a billing dashboard with revenue, outstanding amounts, and a details drawer.',metric:'Revenue this month',value:'€42,800',detail:'12 invoices paid',rows:[['Northstar Studio','Paid'],['Fable & Field','Sent'],['Goodland Co.','Draft']]},
] as const;

export default function Examples(){
  const router=useRouter();
  const {setPrompt}=useStudio();
  function start(prompt:string){setPrompt(prompt);router.push('/build')}
  return <main className={styles.page}>
    <div className={styles.intro}>
      <div><span className={styles.eyebrow}>THE KIT / EXAMPLES</span><h1>Good ideas.<br/><span>A head start.</span></h1></div>
      <div className={styles.introText}><p>See how Revido Kit&apos;s components come together. Start with an idea, then make it yours in the page composer.</p><span>CURATED COMPOSITIONS · SAMPLE DATA</span></div>
    </div>
    <div className={styles.gallery}>
      {examples.map(example=><article className={styles.example} key={example.id}>
        <div className={`${styles.canvas} ${styles[example.id]}`}>
          <Card className={styles.window} aria-label={`${example.title} example preview`}>
            <div className={styles.windowBar}><span className={styles.dots} aria-hidden="true"><i/><i/><i/></span><span>WORKSPACE / {example.category}</span><Icon as={Sparkles} size="xs" /></div>
            <div className={styles.previewBody}>
              <div className={styles.previewHeading}><div><span className={styles.previewOverline}>OVERVIEW</span><h3>{example.title}</h3></div><Badge size="sm" tone="neutral">Sample</Badge></div>
              <div className={styles.metric}><StatCard label={example.metric} value={example.value} detail={example.detail}/></div>
              <div className={styles.listTitle}><strong>{example.id==='billing'?'Recent invoices':example.id==='clients'?'Your clients':'Recent projects'}</strong><span>Sample data</span></div>
              <div className={styles.list}>{example.rows.map(([name,status])=><div className={styles.row} key={name}><Avatar name={name} shape="company" size="md"/><strong>{name}</strong><Badge size="sm" tone={status==='Paid'?'success':status==='In progress'?'primary':'neutral'}>{status}</Badge></div>)}</div>
            </div>
          </Card>
        </div>
        <div className={styles.exampleInfo}><div><span className={styles.exampleMeta}>{example.number} / {example.category}</span><h2>{example.title}</h2><p>{example.description}</p></div><Button variant="outline" className={styles.start} onPress={()=>start(example.prompt)} aria-label={`Start with ${example.title}`}>Start with this idea <Icon as={ArrowUpRight} size="sm" /></Button></div>
      </article>)}
    </div>
    <div className={styles.bottom}><div><span className={styles.eyebrow}>MAKE SOMETHING YOURS</span><h2>Start with a page.<br/>Make it your own.</h2><p>These are curated examples using sample data. Starting an idea opens the composer with a suggested prompt; it won&apos;t generate a page until you choose to.</p></div><Link href="/components">Explore the components <Icon as={ArrowUpRight} size="sm" /></Link></div>
  </main>
}
