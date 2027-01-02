'use client';

import {useEffect} from 'react';
import {Button} from '@revido/kit';
import {reloadIfOutdated} from './recover';

/** In place of a page that could not be drawn. Some pages have no header, so the way home is here too. */
export function LoadErrorPage({error}: {error: unknown}) {
  useEffect(() => void reloadIfOutdated(error), [error]);
  return <main id="main-content" tabIndex={-1} className="document">
    <div className="document-head">
      <h1>This page could not be shown</h1>
      <p role="alert">Something it needs did not load. Check your connection, then load the page again.</p>
      <div className="error-ways">
        <Button size="lg" onPress={() => location.reload()}>Load again</Button>
        <Button size="lg" variant="outline" href="/">Go to the home page</Button>
      </div>
    </div>
  </main>;
}
