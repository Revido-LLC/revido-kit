'use client';

import {useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useStudio} from '../studio/provider';

const links = [
  {href: '/components', label: 'Components'},
  {href: '/examples', label: 'Examples'},
  {href: '/docs', label: 'Docs'},
] as const;

export function SiteShell({children}:{children:React.ReactNode}) {
  const {theme,toggleTheme}=useStudio();
  const [menuOpen,setMenuOpen]=useState(false);
  const pathname=usePathname();
  const navLinks=links.map(({href,label})=><Link key={href} href={href} aria-current={pathname===href||pathname.startsWith(`${href}/`)?'page':undefined} onClick={()=>setMenuOpen(false)}>{label}</Link>);
  return <div className="site" data-theme={theme}>
    <header className="nav">
      <Link className="brand" href="/" aria-label="Revido Kit home" onClick={()=>setMenuOpen(false)}><span className="brand-mark" aria-hidden="true">✳</span><span>revido <b>kit</b></span></Link>
      <nav aria-label="Main navigation">{navLinks}</nav>
      <div className="nav-end">
        <button type="button" className="mobile-menu-toggle" aria-label={menuOpen?'Close navigation':'Open navigation'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={()=>setMenuOpen(open=>!open)}>{menuOpen?'×':'☰'}</button>
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">{theme==='light'?'◐':'☀'}</button>
        <Link className="nav-action" href="/build" aria-current={pathname==='/build'?'page':undefined} onClick={()=>setMenuOpen(false)}>Start building <span aria-hidden="true">↗</span></Link>
      </div>
      <nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-navigation" hidden={!menuOpen}>{navLinks}</nav>
    </header>
    {children}
    <footer><Link href="/" className="brand">✳ &nbsp;revido kit</Link><span>Made for building, by Revido.</span><a href="https://revido.co">Meet Revido ↗</a></footer>
  </div>;
}
