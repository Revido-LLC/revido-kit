import type {Metadata} from 'next';
import {Button, Icon} from '@revido/kit';
import {ArrowRight} from 'lucide-react';
import {SharedPage} from '../../features/docs/shared-page';
import {SITE_NAME} from '../../features/seo/site';

export const metadata: Metadata = {title: `Shared page | ${SITE_NAME}`, robots: {index: false, follow: false}, referrer: 'no-referrer'};

export default function SharePage() {
  return <main id="main-content" tabIndex={-1} className="document">
    <div className="document-head share-head">
      <div className="grid gap-4">
        <h1>Shared page</h1>
        <p>Somebody made this page with Kit components, and shared it with you.</p>
      </div>
      <Button size="lg" variant="outline" href="/build">Build your own page<Icon as={ArrowRight} className="rtl:-scale-x-100" /></Button>
    </div>
    <div className="document-body share-body">
      <SharedPage />
      <noscript>JavaScript is required to view this shared page.</noscript>
    </div>
  </main>;
}
