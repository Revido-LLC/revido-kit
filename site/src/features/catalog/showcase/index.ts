import type {ReactNode} from 'react';
import type {JobId} from '../component-jobs';

/**
 * What the gallery shows for a component when the Kit's own example is too small to say anything there: a button that
 * would open a menu, one badge, a map without a key. One module per group, loaded when the reader comes near it.
 * Everything in them is made with the Kit, with the sample companies of the home page.
 */
export type Showcase = Readonly<Record<string, () => ReactNode>>;

const MODULES: Record<JobId, () => Promise<{showcase: Showcase}>> = {
  'take-actions': () => import('./actions'),
  'collect-input': () => import('./input'),
  'show-records': () => import('./records'),
  'chart-and-measure': () => import('./charts'),
  'chat-and-assistants': () => import('./chat'),
  navigate: () => import('./navigate'),
  'structure-a-page': () => import('./structure'),
  'feedback-and-status': () => import('./feedback'),
  'layer-on-top': () => import('./overlays'),
};

export async function loadShowcase(job: JobId, slug: string): Promise<(() => ReactNode) | null> {
  const {showcase} = await MODULES[job]();
  return Object.hasOwn(showcase, slug) ? showcase[slug]! : null;
}
