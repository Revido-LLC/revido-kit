import type { Metadata } from 'next';
import './globals.css';
import {NextKitProvider} from '@revido-llc/kit/next';
import {revidoFont} from '@revido-llc/kit/next/font';
import {StudioProvider} from '../features/studio/provider';
import {SiteShell} from '../features/navigation/site-shell';
const title='Revido Kit — Build something beautiful';
const description='Free React components and an AI page composer.';
export const metadata: Metadata = {metadataBase:new URL('https://kit.revido.co'),title,description,openGraph:{type:'website',siteName:'Revido Kit',title,description,url:'/'},twitter:{card:'summary',title,description}};
// Browser extensions can add attributes to <html> before React hydrates.
// Suppression is limited to the root: descendants still report mismatches.
// The inline theme script runs before first paint so a saved dark theme
// never flashes light while React hydrates (mirrors StudioProvider's effect).
const themeInit = `try{var t=localStorage.getItem('revido-kit-theme');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var e=document.documentElement;e.dataset.theme=t;e.classList.toggle('dark',t==='dark')}catch(x){}`;
export default function RootLayout({children}:{children: React.ReactNode}) {return <html lang="en" className={revidoFont.variable} suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:themeInit}} /><NextKitProvider><StudioProvider><SiteShell>{children}</SiteShell></StudioProvider></NextKitProvider></body></html>}
