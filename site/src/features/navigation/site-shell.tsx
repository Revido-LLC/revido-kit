'use client';

import {useState} from 'react';
import {Button, Icon, Link, PageInset, Popover, PopoverTrigger} from '@revido/kit';
import {ArrowDown, ArrowUpRight, Menu, Moon, Sun} from 'lucide-react';
import {usePathname} from 'next/navigation';
import {useStudio} from '../studio/provider';
import type {SearchComponent} from '../catalog/search';
import {SpotlightSearch} from './spotlight-search';
import {SiteAppearance} from './site-appearance';
import {RevidoMark} from '../brand/revido-mark';

const links = [
  {href: '/components', label: 'Components'},
  {href: '/examples', label: 'Examples'},
  {href: '/colors', label: 'Colors'},
  {href: '/playground', label: 'Theme editor'},
  {href: '/docs', label: 'Quickstart'},
] as const;

export function SiteShell({children,searchIndex}:{children:React.ReactNode;searchIndex:readonly SearchComponent[]}) {
  const {theme,toggleTheme}=useStudio();
  const [menuOpen,setMenuOpen]=useState(false);
  const pathname=usePathname();
  const buildingHere=pathname==='/';
  const catalog=pathname==='/components'||pathname.startsWith('/components/');
  function openBuilder() {
    setMenuOpen(false);
  }
  const navLinks=links.map(({href,label})=><Link variant="subtle" underline={false} key={href} href={href} aria-current={pathname===href||pathname.startsWith(`${href}/`)?'page':undefined} onPress={()=>setMenuOpen(false)}>{label}</Link>);
  return <div className="site" data-theme={theme} data-catalog={catalog||undefined}>
    <div className="site-skip"><Button variant="outline" shape="control" asChild><a href="#main-content">Skip to content</a></Button></div>
    <header className="nav" aria-label="Revido Kit">
      <PageInset className="nav-inner">
        <Link variant="subtle" underline={false} className="brand" href="/" aria-label="Revido Kit home" onPress={()=>setMenuOpen(false)}><RevidoMark size={26} className="brand-mark" tone="brand" /><span>Revido <b>Kit</b></span></Link>
        <div className="nav-content">
          <nav aria-label="Main navigation">{navLinks}</nav>
          <div className="nav-end">
            <SpotlightSearch components={searchIndex} />
            <PopoverTrigger isOpen={menuOpen} onOpenChange={setMenuOpen}>
              <Button variant="ghost" size="icon" className="mobile-menu-toggle" aria-label="Open navigation"><Icon as={Menu} /></Button>
              <Popover aria-label="Site menu" size="sm" placement="bottom end">
                <nav aria-label="Mobile navigation" className="mobile-navigation">
                  {navLinks}
                  <Link variant="subtle" href={buildingHere ? '#builder' : '/build'} onPress={openBuilder}>Start building</Link>
                </nav>
              </Popover>
            </PopoverTrigger>
            <SiteAppearance />
            <Button variant="ghost" size="icon" className="theme-toggle" onPress={toggleTheme} aria-label="Toggle theme"><Icon as={theme==='light'?Moon:Sun} /></Button>
            <Button variant="outline" shape="control" className="nav-action" href={buildingHere?'#builder':'/build'} aria-label="Start building" aria-current={pathname==='/build'?'page':undefined} onPress={openBuilder}><span>Start building</span><Icon as={buildingHere?ArrowDown:ArrowUpRight} size="sm" /></Button>
          </div>
        </div>
      </PageInset>
    </header>
    {children}
    <footer className="site-footer"><PageInset className="site-footer-inner"><Link variant="subtle" underline={false} href="/" className="brand"><RevidoMark size={20} className="brand-mark" tone="brand" /><span>Revido <b>Kit</b></span></Link><span>Made for building, by Revido.</span><div style={{display:'flex',gap:'16px',alignItems:'center'}}><Link variant="subtle" href="https://github.com/Revido-LLC/revido-kit">GitHub</Link><Link variant="subtle" href="https://revido.co">Meet Revido</Link></div></PageInset></footer>
  </div>;
}
