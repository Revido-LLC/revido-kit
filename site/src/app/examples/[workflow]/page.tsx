import {Badge, Button, Card, Link} from '@revido/kit';
import {notFound} from 'next/navigation';
import {WorkflowDemo} from '../../../features/examples/workflow-demo';
import {workflowExamples} from '../../../features/examples/workflow-examples';
import {kitStarterUrl} from '../../../features/home/agent-start';
import {StructuredData} from '../../../features/seo/json-ld';
import {pageMetadata} from '../../../features/seo/metadata';
import {breadcrumbJsonLd, examplePageJsonLd} from '../../../features/seo/structured-data';
import styles from '../examples.module.css';

type WorkflowPageProps = {params: Promise<{workflow: string}>};

export function generateStaticParams() {
  return workflowExamples.map(example => ({workflow: example.slug}));
}

export async function generateMetadata({params}: WorkflowPageProps) {
  const {workflow} = await params;
  const example = workflowExamples.find(item => item.slug === workflow);
  return example ? pageMetadata({path: `/examples/${example.slug}`, title: `${example.title} — working React example`, description: `${example.description} A working workflow built with Revido Kit components and sample data.`, card: `examples-${example.slug}`, type: 'article'}) : {};
}

export default async function WorkflowPage({params}: WorkflowPageProps) {
  const {workflow} = await params;
  const example = workflowExamples.find(item => item.slug === workflow);
  if (!example) notFound();

  return <main id="main-content" tabIndex={-1} className={styles.page}>
    <StructuredData data={[examplePageJsonLd(example), breadcrumbJsonLd([{name: 'Examples', path: '/examples'}, {name: example.title, path: `/examples/${example.slug}`}])]} />
    <Link href="/examples" variant="subtle" className={styles.workflowBack}>All examples</Link>
    <header className={styles.workflowHeading}>
      <p>Independent example inspired by {example.inspiration}</p>
      <h1>{example.title}</h1>
      <p>{example.description}</p>
    </header>
    <section className={`site-grid ${styles.workflowCanvas}`} aria-label={example.title + ' demo'}>
      <Card padding="none" className={styles.workflowWindow}>
        <header className={styles.workflowBar}>
          <h2>{example.title}</h2>
          <Badge tone="neutral" variant="soft" size="sm">Sample data</Badge>
        </header>
        <div className={styles.workflowBody}><WorkflowDemo workflow={example.slug} /></div>
      </Card>
    </section>
    <footer className={styles.workflowFooter}>
      <Button href={kitStarterUrl} shape="control">Get the Next.js starter</Button>
      <Link href="/docs#coding-agents" variant="subtle">Build with your coding agent</Link>
    </footer>
  </main>;
}
