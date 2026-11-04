import type { Metadata } from 'next';
import './globals.css';
import {NextKitProvider} from '@revido-llc/kit/next';
import {revidoFont} from '@revido-llc/kit/next/font';
import {StudioProvider} from '../features/studio/provider';
import {SiteShell} from '../features/navigation/site-shell';
export const metadata: Metadata = {title:'Revido Kit — Build something beautiful',description:'Free React components and an AI page composer.'};
// Browser extensions can add attributes to <html> before React hydrates.
// Suppression is limited to the root: descendants still report mismatches.
export default function RootLayout({children}:{children: React.ReactNode}) {return <html lang="en" className={revidoFont.variable} suppressHydrationWarning><body><NextKitProvider><StudioProvider><SiteShell>{children}</SiteShell></StudioProvider></NextKitProvider></body></html>}
