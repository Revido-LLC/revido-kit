'use client';

import {useEffect, useSyncExternalStore} from 'react';
import {Button, Icon, Link, PageInset} from '@revido/kit';
import {Moon, Sun} from 'lucide-react';
import {usePathname, useRouter} from 'next/navigation';
import {useStudio} from '../studio/provider';
import {SpotlightSearch} from './spotlight-search';
import {SiteAppearance} from './site-appearance';
import {MobileMenu} from './mobile-menu';
import {RevidoMark} from '../brand/revido-mark';
import {GitHubMark} from '../brand/github-mark';
import {SiteFooter} from './site-footer';
import {LoadNotice} from '../loading/load-notice';
import {GITHUB_URL, isCurrent, movedSection, SITE_LINKS} from './site-links';

// Noted after a frame and on scroll. Reading scrollY while React takes over the page makes the browser lay it all out first.
let isScrolled = false;
const subscribeScroll = (onChange: () => void) => {
  const note = () => {
    if (isScrolled === scrollY > 4) return;
    isScrolled = !isScrolled;
    onChange();
  };
  let second = 0;
  const first = requestAnimationFrame(() => {second = requestAnimationFrame(note);});
  addEventListener('scroll', note, {passive: true});
  return () => {
    cancelAnimationFrame(first);
    cancelAnimationFrame(second);
    removeEventListener('scroll', note);
  };
};

export function SiteShell({children}:{children:React.ReactNode}) {
  const {theme,toggleTheme}=useStudio();
  const pathname=usePathname();
  const router=useRouter();
  const scrolled=useSyncExternalStore(subscribeScroll,()=>isScrolled,()=>false);
  const catalog=pathname==='/components'||pathname.startsWith('/components/');
  useEffect(()=>{
    const target=movedSection(pathname,location.hash);
    if(target&&!document.getElementById(location.hash.slice(1)))router.replace(target);
  },[pathname,router]);
  return <div className="site" data-theme={theme} data-catalog={catalog||undefined}>
    <div className="site-skip"><Button variant="outline" shape="control" asChild><a href="#main-content">Skip to content</a></Button></div>
    <header className="nav" aria-label="Revido Kit" data-scrolled={scrolled||undefined}>
      <PageInset className="nav-inner">
        <Link variant="subtle" underline={false} href="/" aria-label="Revido Kit home"><span className="brand"><RevidoMark size={26} className="brand-mark" tone="brand" /><span>Revido <b>Kit</b></span></span></Link>
        <div className="nav-content">
          <nav aria-label="Main navigation">{SITE_LINKS.map(({href,label})=><Link variant="subtle" underline={false} key={href} href={href} aria-current={isCurrent(pathname,href)?'page':undefined}>{label}</Link>)}</nav>
          <div className="nav-end">
            <SpotlightSearch theme={theme} toggleTheme={toggleTheme} />
            <SiteAppearance />
            {/* Both icons are in the page and the stylesheet shows one, so a saved dark theme never swaps them while loading. */}
            <Button variant="ghost" size="icon" className="theme-toggle" onPress={toggleTheme} aria-label="Toggle theme"><span className="theme-toggle-light"><Icon as={Moon} /></span><span className="theme-toggle-dark"><Icon as={Sun} /></span></Button>
            <Button variant="ghost" size="icon" className="nav-github" href={GITHUB_URL} aria-label="Revido Kit on GitHub"><GitHubMark /></Button>
            <MobileMenu theme={theme} toggleTheme={toggleTheme} />
          </div>
        </div>
      </PageInset>
    </header>
    {children}
    <SiteFooter />
    <LoadNotice />
  </div>;
}
