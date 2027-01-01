import type { Metadata, Viewport } from 'next';
import './globals.css';
import {NextKitProvider} from '@revido/kit/next';
import {preload} from 'react-dom';
import localFont from 'next/font/local';
import {StudioProvider} from '../features/studio/provider';
import {SiteShell} from '../features/navigation/site-shell';

const title='Revido Kit: one kit for any kind of app';
const description='React components that fit together. Choose your colors, corners and font once, and every screen follows.';
const displayFont = localFont({src:'../features/home/fonts/bricolage-grotesque-latin.woff2',weight:'400 800',variable:'--font-landing-display',display:'swap',fallback:['Display Fallback','Display Fallback Roboto']});
const dmSans = localFont({src:'../features/brand/fonts/dm-sans.ttf',weight:'100 1000',variable:'--font-dm-sans',display:'swap',preload:false});
const instrumentSerif = localFont({src:'../features/brand/fonts/instrument-serif.ttf',weight:'400',variable:'--font-instrument-serif',display:'swap',preload:false});
export const metadata: Metadata = {metadataBase:new URL('https://kit.revido.co'),title,description,openGraph:{type:'website',siteName:'Revido Kit',title,description,url:'/'},twitter:{card:'summary_large_image',title,description}};
// Browser chrome colour: the Kit's --background in each theme (gray-25 / gray-950, resolved to sRGB).
export const viewport: Viewport = {interactiveWidget:'resizes-content',themeColor:[{media:'(prefers-color-scheme: light)',color:'#fdfcfa'},{media:'(prefers-color-scheme: dark)',color:'#100e0c'}]};
// Browser extensions can add attributes to <html> before React hydrates.
// Suppression is limited to the root: descendants still report mismatches.
// The inline theme script runs before first paint so a saved dark theme
// never flashes light while React hydrates (mirrors StudioProvider's effect).
const themeInit = `try{var t=localStorage.getItem('revido-kit-theme');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var e=document.documentElement;e.dataset.theme=t;e.classList.toggle('dark',t==='dark')}catch(x){}`;
// React Aria adds this rule when the first button goes live, and a new layer makes the browser restyle the whole page.
// It skips that when an element with this id is there, so the rule comes before the first paint instead.
const pressableStyle = `try{var s=document.createElement('style');s.id='react-aria-pressable-style';s.textContent='@layer{[data-react-aria-pressable]{touch-action:pan-x pan-y pinch-zoom}}';document.head.prepend(s)}catch(x){}`;
export default function RootLayout({children}:{children: React.ReactNode}) {preload('/fonts/inter-latin-4.1.woff2',{as:'font',type:'font/woff2',crossOrigin:'anonymous'});return <html lang="en" className={`${displayFont.variable} ${dmSans.variable} ${instrumentSerif.variable}`} suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:themeInit+';'+pressableStyle}} /><NextKitProvider><StudioProvider><SiteShell>{children}</SiteShell></StudioProvider></NextKitProvider></body></html>}
