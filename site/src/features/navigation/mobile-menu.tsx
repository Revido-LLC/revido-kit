'use client';

import {useState} from 'react';
import {Button, Icon} from '@revido/kit';
import {Menu} from 'lucide-react';
import {laterPart} from '../loading/later-part';
import type {MobileMenuSheetProps} from './mobile-menu-sheet';

const useSheet = laterPart<MobileMenuSheetProps>(() => import('./mobile-menu-sheet').then(({MobileMenuSheet}) => MobileMenuSheet));

export function MobileMenu({theme, toggleTheme}: {theme: 'light' | 'dark'; toggleTheme: () => void}) {
  const [open, setOpen] = useState(false);
  const sheet = useSheet();
  return <>
    <Button variant="ghost" size="icon" className="mobile-menu-toggle" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={open} onPress={() => sheet.open(() => setOpen(true))}><Icon as={Menu} /></Button>
    {sheet.render({open, setOpen, theme, toggleTheme})}
  </>;
}
