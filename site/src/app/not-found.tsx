import type {Metadata} from 'next';
import registry from '@revido/kit/registry.json';
import {FindPage} from '../features/docs/find-page';

// Static export writes this as out/404.html; the asset config's not_found_handling serves it with a 404 status for
// any path without a file, so a mistyped or retired URL gets a way back instead of an empty response.
export const metadata: Metadata = {title: 'Page not found | Revido Kit', robots: {index: false, follow: true}};

const components = registry.components.map(({slug, component, category, description}) => ({slug, component, category, description}));

export default function NotFound() {
  return <main id="main-content" tabIndex={-1} className="document">
    <div className="document-head">
      <h1>Page not found</h1>
      <p>This page moved or never existed. Search for it, or start from one of these.</p>
    </div>
    <div className="document-body"><FindPage components={components} /></div>
  </main>;
}
