import {Badge, Button, Card, Link} from '@revido/kit';
import registry from '@revido/kit/registry.json';
import {notFound} from 'next/navigation';
import {relatedComponentPath} from '../../../features/catalog/documentation';
import {WorkflowDemo} from '../../../features/examples/workflow-demo';
import {inspirationOf, workflowExamples} from '../../../features/examples/workflow-examples';
import {kitStarterUrl} from '../../../features/home/agent-start';
import {StructuredData} from '../../../features/seo/json-ld';
import {pageMetadata, trimDescription} from '../../../features/seo/metadata';
import {breadcrumbJsonLd, examplePageJsonLd} from '../../../features/seo/structured-data';
import styles from '../examples.module.css';

type WorkflowPageProps = {params: Promise<{workflow: string}>};

/** A component's catalog summary, cut to its first sentence so the list stays scannable. */
function summary(description: string): string {
  const flat = description.replace(/[`*]/g, '').replace(/\s+/g, ' ').trim();
  return trimDescription(flat.match(/^.+?[.:](?=\s|$)/)?.[0].replace(/:$/, '.') ?? flat, 120);
}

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

  const wide = 'wide' in example;
  return <main id="main-content" tabIndex={-1} className={styles.page}>
    <StructuredData data={[examplePageJsonLd(example), breadcrumbJsonLd([{name: 'Examples', path: '/examples'}, {name: example.title, path: `/examples/${example.slug}`}])]} />
    <Link href="/examples" variant="subtle" className={styles.workflowBack}>All examples</Link>
    <header className={styles.workflowHeading}>
      <p>{inspirationOf(example) ? `Independent example inspired by ${inspirationOf(example)}` : 'Whole app screen'}</p>
      <h1>{example.title}</h1>
      <p>{example.description}</p>
    </header>
    <section className={`site-grid ${styles.workflowCanvas}`} aria-label={example.title + ' demo'}>
      <Card padding="none" className={`${styles.workflowWindow} ${wide ? styles.workflowWide : ''}`}>
        <header className={styles.workflowBar}>
          <h2>{example.title}</h2>
          <Badge tone="neutral" variant="soft" size="sm">Sample data</Badge>
        </header>
        <div className={wide ? undefined : styles.workflowBody}><WorkflowDemo workflow={example.slug} /></div>
      </Card>
    </section>
    <section className={styles.workflowComponents} aria-labelledby="built-with">
      <h2 id="built-with">Components in this example</h2>
      <ul>{example.components.map(name => {
        const entry = registry.components.find(component => component.component === name);
        const path = relatedComponentPath(name, registry.components);
        return entry && path ? <li key={name}><Link href={path}>{name}</Link><span>{summary(entry.description)}</span></li> : null;
      })}</ul>
    </section>
    <footer className={styles.workflowFooter}>
      <Link href={`/playground?show=${example.slug}`} variant="subtle">Try it in your own look</Link>
      <Button href={kitStarterUrl} shape="control">Get the Next.js starter</Button>
      <Link href="/docs#coding-agents" variant="subtle">Build with your coding agent</Link>
    </footer>
  </main>;
}
