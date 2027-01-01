'use client';

import {useEffect, useState} from 'react';
import {Button, Icon, Link} from '@revido/kit';
import {Menu} from 'lucide-react';
import {usePathname} from 'next/navigation';
import {laterPart} from '../loading/later-part';
import type {MobileMenuSheetProps} from './mobile-menu-sheet';
import {GITHUB_URL, isCurrent, MENU_LINKS} from './site-links';

const useSheet = laterPart<MobileMenuSheetProps>(() => import('./mobile-menu-sheet').then(({MobileMenuSheet}) => MobileMenuSheet));

export function MobileMenu({theme, toggleTheme}: {theme: 'light' | 'dark'; toggleTheme: () => void}) {
  const [open, setOpen] = useState(false);
  // Without the code of the sheet the links stand under the header, so the menu still leads somewhere.
  const [isPlain, setPlain] = useState(false);
  const pathname = usePathname();
  useEffect(() => setPlain(false), [pathname]);
  const sheet = useSheet();
  const press = () => isPlain ? setPlain(false) : sheet.open(() => setOpen(true), () => setPlain(true));
  return <>
    <Button variant="ghost" size="icon" className="mobile-menu-toggle" aria-label="Open navigation" aria-haspopup={isPlain ? undefined : 'dialog'} aria-expanded={open || isPlain} onPress={press}><Icon as={Menu} /></Button>
    {isPlain && <nav aria-label="Mobile navigation" className="mobile-plain">
      {MENU_LINKS.map(({href, label}) => <Link key={href} variant="subtle" underline={false} href={href} aria-current={isCurrent(pathname, href) ? 'page' : undefined} onPress={() => setPlain(false)}>{label}</Link>)}
      <Link variant="subtle" underline={false} href={GITHUB_URL}>GitHub</Link>
    </nav>}
    {sheet.render({open, setOpen, theme, toggleTheme})}
  </>;
}
