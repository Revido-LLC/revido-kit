import {Page, PageHeader} from '@revido/kit';
import registry from '@revido/kit/registry.json';
import {workflowExamples} from '../../features/examples/workflow-examples';
import {Playground} from '../../features/playground/playground';
import {pageMetadata} from '../../features/seo/metadata';

export const metadata = pageMetadata({path: '/playground', title: 'Playground — see any component in your theme', description: 'Set corners, shadows, lines, surfaces and color, and see every Revido Kit component in that theme beside the default. Share the view as a link or copy the theme code.'});

// A part has no preview of its own; the playground shows it inside the component it belongs to.
const parents = new Map(registry.components.flatMap(({slug, subcomponents}) => subcomponents.map(part => [part, slug] as const)));
const entries = [
  ...workflowExamples.map(({slug, title}) => ({slug, name: `${title} (screen)`})),
  ...registry.components.map(({slug, component}) => ({slug, name: component, parent: parents.get(component)})),
];

export default function PlaygroundPage() {
  return <main id="main-content" tabIndex={-1} className="components-overview playground-page">
    <Page>
      <PageHeader className="components-intro" title="Playground" description="Set the theme, see any component in it, and share the exact view as a link." />
      <Playground entries={entries} />
    </Page>
  </main>;
}
