'use client';

import {useState} from 'react';
import {Button, Icon, Link, Popover, PopoverTrigger} from '@revido-llc/kit';
import {ArrowUpRight, Menu, Moon, Sun} from 'lucide-react';
import {usePathname} from 'next/navigation';
import {useStudio} from '../studio/provider';
import {RevidoMark} from '../brand/revido-mark';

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
    <header className="nav" aria-label="Revido Kit">
      <Link variant="subtle" className="brand" href="/" aria-label="Revido Kit home" onPress={()=>setMenuOpen(false)}><RevidoMark size={26} className="brand-mark" /><span>Revido <b>Kit</b></span></Link>
      <nav aria-label="Main navigation">{navLinks}</nav>
      <div className="nav-end">
        <PopoverTrigger isOpen={menuOpen} onOpenChange={setMenuOpen}>
          <Button variant="ghost" size="icon" className="mobile-menu-toggle" aria-label="Open navigation"><Icon as={Menu} /></Button>
          <Popover aria-label="Site menu" size="sm" placement="bottom end">
            <nav aria-label="Mobile navigation" className="mobile-navigation">
              {navLinks}
              <Link variant="subtle" href="/build" onPress={()=>setMenuOpen(false)}>Start building</Link>
            </nav>
          </Popover>
        </PopoverTrigger>
        <Button variant="ghost" size="icon" className="theme-toggle" onPress={toggleTheme} aria-label="Toggle theme"><Icon as={theme==='light'?Moon:Sun} /></Button>
        <Button variant="outline" className="nav-action" href="/build" aria-current={pathname==='/build'?'page':undefined} onPress={()=>setMenuOpen(false)}>Start building <Icon as={ArrowUpRight} size="sm" /></Button>
      </div>
    </header>
    {children}
    <footer><Link variant="subtle" href="/" className="brand"><RevidoMark size={20} className="brand-mark" /><span>Revido <b>Kit</b></span></Link><span>Made for building, by Revido.</span><Link variant="subtle" href="https://revido.co">Meet Revido</Link></footer>
  </div>;
}
