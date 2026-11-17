import type {Metadata} from 'next';
import {Icon, Link} from '@revido-llc/kit';
import {ArrowLeft} from 'lucide-react';
import {StudioSlot} from '../../features/studio/provider';
export const metadata:Metadata={title:'Shared page — Revido Kit',robots:{index:false,follow:false},referrer:'no-referrer'};
export default function SharePage(){return <main className="document"><Link href="/" className="document-back"><Icon as={ArrowLeft} size="sm" /> Revido Kit</Link><h1>Shared page</h1><StudioSlot mode="share"/><noscript>JavaScript is required to view this shared page.</noscript></main>}
