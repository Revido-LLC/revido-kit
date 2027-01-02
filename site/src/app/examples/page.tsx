import {ExamplesIndex} from '../../features/examples/examples-index';
import {workflowExamples} from '../../features/examples/workflow-examples';
import {StructuredData} from '../../features/seo/json-ld';
import {pageMetadata} from '../../features/seo/metadata';
import {examplesIndexJsonLd} from '../../features/seo/structured-data';

export const metadata = pageMetadata({path: '/examples', title: 'Examples — working React workflows and starters', description: 'Run working React workflows built with Revido Kit, from invoice review to monitor settings, or open a starter page in the page builder.', card: 'examples'});

export default function Examples() {
  return <><StructuredData data={examplesIndexJsonLd(workflowExamples)} /><ExamplesIndex /></>;
}
