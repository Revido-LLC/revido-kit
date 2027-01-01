import {Button, Icon, Link} from '@revido/kit';
import registry from '@revido/kit/registry.json';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {notFound} from 'next/navigation';
import {KIT_BASE_URL} from '../../../features/catalog/agent-prompt';
import {relatedComponentPath} from '../../../features/catalog/documentation';
import {appFiles} from '../../../features/examples/app-files';
import {AppPicture} from '../../../features/examples/app-picture';
import {ExampleCode} from '../../../features/examples/example-code';
import {ExampleStage} from '../../../features/examples/example-stage';
import {ownMode} from '../../../features/examples/looks';
import {SHOWCASE} from '../../../features/examples/showcase';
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
  const index = workflowExamples.findIndex(item => item.slug === workflow);
  const example = workflowExamples[index];
  if (!example) notFound();

  const idea = inspirationOf(example);
  const parts = example.components.flatMap(name => {
    const entry = registry.components.find(component => component.component === name);
    const path = relatedComponentPath(name, registry.components);
    return entry && path ? [{name, path, text: summary(entry.description)}] : [];
  });
  const prompt = [
    `Add the "${example.title}" example of Revido Kit to my project as a page, then adapt it to my data. ${example.description}`,
    `First read the Kit-wide rules: ${KIT_BASE_URL}/llms.txt`,
    `Then read the docs of the components it uses: ${parts.map(({path}) => `${KIT_BASE_URL}${path}.md`).join(' ')}`,
    'Use the installed version of @revido/kit. Keep the files split as they are, keep the empty, loading and error states, and replace the sample data last. Check the result at desktop and phone widths and with the keyboard.',
  ].join('\n');
  const next = [1, 2, 3].map(step => workflowExamples[(index + step) % workflowExamples.length]!);

  return <main id="main-content" tabIndex={-1} className={styles.page}>
    <StructuredData data={[examplePageJsonLd(example), breadcrumbJsonLd([{name: 'Examples', path: '/examples'}, {name: example.title, path: `/examples/${example.slug}`}])]} />
    <div className={styles.top}>
    <header className={styles.exampleHead}>
      <Link href="/examples" variant="subtle" underline={false}><span className={styles.arrow}><Icon as={ArrowLeft} className="rtl:-scale-x-100" />All examples</span></Link>
      <h1>{example.title}</h1>
      <p>{example.description}</p>
    </header>
    <ExampleStage slug={example.slug} title={example.title} dark={ownMode(example.slug) === 'dark'} />
    <section className={styles.tries} aria-labelledby="try-title">
      <h2 id="try-title">Try this</h2>
      <ul>{SHOWCASE[example.slug].tries.map(text => <li key={text}>{text}</li>)}</ul>
    </section>
    </div>
    <ExampleCode files={appFiles(example.slug)} prompt={prompt} />
    <section className={styles.parts} aria-labelledby="built-with">
      <h2 id="built-with">Components in this example</h2>
      <ul>{parts.map(({name, path, text}) => <li key={name}><Link href={path}><span className={styles.partName}>{name}</span></Link><span>{text}</span></li>)}</ul>
    </section>
    <section className={styles.start} aria-labelledby="start-title">
      <div><h2 id="start-title">Make it yours</h2><p>Put your colors and font on this app, or start with an empty project that has the Kit in place.{idea && ` The idea for this example comes from ${idea}; the code is ours.`}</p></div>
      <div className={styles.startLinks}>
        <Button size="lg" href={`/playground?show=${example.slug}`}>Try it in your own look</Button>
        <Button size="lg" variant="outline" href={kitStarterUrl}>Get the Next.js starter</Button>
        <Button size="lg" variant="ghost" href="/docs#coding-agents">Build with your coding agent</Button>
      </div>
    </section>
    <section className={styles.next} aria-labelledby="next-title">
      <h2 id="next-title">More examples</h2>
      <ul>{next.map(({slug, title}) => <li key={slug}><div className={styles.nextPicture} data-phone={SHOWCASE[slug].phone}><AppPicture slug={slug} phone={SHOWCASE[slug].phone} /></div><Link href={`/examples/${slug}`} variant="subtle"><span className={styles.arrow}>{title}<Icon as={ArrowRight} className="rtl:-scale-x-100" /></span></Link></li>)}</ul>
    </section>
  </main>;
}
