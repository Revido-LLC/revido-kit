import {notFound} from 'next/navigation';
import {FullApp} from '../../../../features/examples/full-app';
import {workflowExamples} from '../../../../features/examples/workflow-examples';

export const dynamicParams = false;
export function generateStaticParams() {
  return workflowExamples.map(example => ({workflow: example.slug}));
}

// The app alone in the window. It shows the same as the example page, so search engines should only keep that one.
export async function generateMetadata({params}: {params: Promise<{workflow: string}>}) {
  const {workflow} = await params;
  const example = workflowExamples.find(item => item.slug === workflow);
  return {title: example ? `${example.title}, full screen | Revido Kit` : undefined, robots: {index: false, follow: true}, alternates: {canonical: `/examples/${workflow}`}};
}

export default async function FullAppPage({params}: {params: Promise<{workflow: string}>}) {
  const {workflow} = await params;
  const example = workflowExamples.find(item => item.slug === workflow);
  if (!example) notFound();
  return <FullApp slug={example.slug} title={example.title} />;
}
