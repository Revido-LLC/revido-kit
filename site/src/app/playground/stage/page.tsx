import type {Metadata} from 'next';
import {Stage} from '../../../features/playground/stage';
import {playgroundEntries} from '../../../features/playground/entries';

// The inside of the theme editor's frame. Nobody should land here from a search.
export const metadata: Metadata = {title: 'App preview', robots: {index: false, follow: false}};

export default function StagePage() {
  return <main id="main-content" tabIndex={-1}><Stage entries={playgroundEntries} /></main>;
}
