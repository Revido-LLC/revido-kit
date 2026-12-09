import {Button, PageInset} from '@revido/kit';
import type {Metadata} from 'next';

// Static export writes this as out/404.html; the asset config's not_found_handling serves it with a 404 status for
// any path without a file, so a mistyped or retired URL gets a way back instead of an empty response.
export const metadata: Metadata = {title: 'Page not found | Revido Kit', robots: {index: false, follow: true}};

export default function NotFound() {
  return <main id="main-content" tabIndex={-1} className="document">
    <div className="document-hero">
      <PageInset className="document-head">
        <h1>Page not found</h1>
        <p>This page moved or never existed. Components, examples and the quickstart are a click away.</p>
        <div className="document-actions">
          <Button href="/components" shape="control">Browse components</Button>
          <Button href="/examples" variant="outline" shape="control">See examples</Button>
          <Button href="/docs" variant="ghost" shape="control">Quickstart</Button>
        </div>
      </PageInset>
    </div>
  </main>;
}
