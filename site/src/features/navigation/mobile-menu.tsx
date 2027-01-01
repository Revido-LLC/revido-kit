'use client';

import {useState} from 'react';
import {Button, Icon, Link, SegmentedControl, Sheet, SheetBody, SheetFooter, SheetHeader, SheetTitle} from '@revido/kit';
import {Menu, Moon, Sun, X} from 'lucide-react';
import {usePathname} from 'next/navigation';
import {GitHubMark} from '../brand/github-mark';
import {GITHUB_URL, isCurrent, SITE_LINKS} from './site-links';

const MODES = [
  {value: 'light' as const, label: 'Light', leading: {kind: 'icon' as const, icon: <Sun />}},
  {value: 'dark' as const, label: 'Dark', leading: {kind: 'icon' as const, icon: <Moon />}},
];
const MENU_LINKS = [...SITE_LINKS, {href: '/build', label: 'Page builder'}] as const;

/** The site's pages on a phone: a whole sheet, with links large enough to hit without looking. */
export function MobileMenu({theme, toggleTheme}: {theme: 'light' | 'dark'; toggleTheme: () => void}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);
  return <>
    <Button variant="ghost" size="icon" className="mobile-menu-toggle" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={open} onPress={() => setOpen(true)}><Icon as={Menu} /></Button>
    <Sheet size="md" isOpen={open} onOpenChange={setOpen}>
      <SheetHeader className="mobile-menu-head">
        <SheetTitle>Menu</SheetTitle>
        <Button variant="ghost" size="icon" aria-label="Close navigation" onPress={close}><Icon as={X} /></Button>
      </SheetHeader>
      <SheetBody>
        <nav aria-label="Mobile navigation" className="mobile-navigation">
          {MENU_LINKS.map(({href, label}) => <Link key={href} variant="subtle" underline={false} href={href} aria-current={isCurrent(pathname, href) ? 'page' : undefined} onPress={close}>{label}</Link>)}
        </nav>
      </SheetBody>
      <SheetFooter>
        <div className="mobile-menu-foot">
          <SegmentedControl aria-label="Light or dark" size="lg" value={theme} onChange={next => {if (next !== theme) toggleTheme();}} options={MODES} />
          <Button variant="outline" size="lg" href={GITHUB_URL}><GitHubMark />GitHub</Button>
        </div>
      </SheetFooter>
    </Sheet>
  </>;
}
