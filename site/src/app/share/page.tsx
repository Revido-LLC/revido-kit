import type {Metadata} from 'next';
import {Button, Icon, PageInset} from '@revido-llc/kit';
import {ArrowUpRight} from 'lucide-react';
import {StudioSlot} from '../../features/studio/provider';
export const metadata:Metadata={title:'Shared page — Revido Kit',robots:{index:false,follow:false},referrer:'no-referrer'};
export default function SharePage() {
  return <main id="main-content" tabIndex={-1} className="document">
    <div className="document-hero">
      <PageInset className="document-head">
        <h1>Shared page</h1>
        <Button href="/build" variant="outline" shape="control">Build your own page <Icon as={ArrowUpRight} size="sm" /></Button>
      </PageInset>
    </div>
    <PageInset className="document-body share-body">
      <StudioSlot mode="share" />
      <noscript>JavaScript is required to view this shared page.</noscript>
    </PageInset>
  </main>;
}
