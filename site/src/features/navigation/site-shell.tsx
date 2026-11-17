'use client';

import {useState} from 'react';
import {Button, Icon, Link} from '@revido-llc/kit';
import {ArrowUpRight, Menu, Moon, Sun, X} from 'lucide-react';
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
  const navLinks=links.map(({href,label})=><Link variant="subtle" key={href} href={href} aria-current={pathname===href||pathname.startsWith(`${href}/`)?'page':undefined} onPress={()=>setMenuOpen(false)}>{label}</Link>);
  return <div className="site" data-theme={theme}>
    <header className="nav">
      <Link variant="subtle" className="brand" href="/" aria-label="Revido Kit home" onPress={()=>setMenuOpen(false)}><span className="brand-mark" aria-hidden="true">✳</span><span>revido <b>kit</b></span></Link>
      <nav aria-label="Main navigation">{navLinks}</nav>
      <div className="nav-end">
        <Button variant="ghost" size="icon" className="mobile-menu-toggle" aria-label={menuOpen?'Close navigation':'Open navigation'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onPress={()=>setMenuOpen(open=>!open)}><Icon as={menuOpen?X:Menu} /></Button>
        <Button variant="ghost" size="icon" className="theme-toggle" onPress={toggleTheme} aria-label="Toggle theme"><Icon as={theme==='light'?Moon:Sun} /></Button>
        <Button variant="outline" className="nav-action" href="/build" aria-current={pathname==='/build'?'page':undefined} onPress={()=>setMenuOpen(false)}>Start building <Icon as={ArrowUpRight} size="sm" /></Button>
      </div>
      <nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-navigation" hidden={!menuOpen}>{navLinks}<Link variant="subtle" href="/build" onPress={()=>setMenuOpen(false)}>Start building</Link></nav>
    </header>
    {children}
    <footer><Link variant="subtle" href="/" className="brand">✳ &nbsp;revido kit</Link><span>Made for building, by Revido.</span><Link variant="subtle" href="https://revido.co">Meet Revido</Link></footer>
  </div>;
}
