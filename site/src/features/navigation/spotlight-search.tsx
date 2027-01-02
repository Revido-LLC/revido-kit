'use client';

import {useEffect, useState} from 'react';
import {Button, CommandTrigger, Icon, formatShortcut, useShortcut} from '@revido/kit';
import {Search} from 'lucide-react';
import {laterPart} from '../loading/later-part';
import {loadSearchComponents} from '../catalog/search-components';
import type {SpotlightDialogProps} from './spotlight-dialog';

const shortcutKey = 'mod+k';

const useDialog = laterPart<SpotlightDialogProps>(async () => {
  const [{SpotlightDialog}, components] = await Promise.all([import('./spotlight-dialog'), loadSearchComponents()]);
  return props => <SpotlightDialog components={components} {...props} />;
});

/** The search field of the header. The search itself arrives when the page is at rest. */
export function SpotlightSearch({theme, toggleTheme}: {theme: 'light' | 'dark'; toggleTheme: () => void}) {
  const [open, setOpen] = useState(false);
  const [shortcut, setShortcut] = useState('Ctrl+K');
  const dialog = useDialog();

  useEffect(() => setShortcut(formatShortcut(shortcutKey)), []);
  useShortcut(shortcutKey, () => open ? setOpen(false) : dialog.open(() => setOpen(true)));

  const both = {
    'aria-label': 'Search site',
    'aria-expanded': open,
    'aria-keyshortcuts': shortcut.startsWith('⌘') ? 'Meta+K' : 'Control+K',
    onPress: () => dialog.open(() => setOpen(true)),
  };
  return <>
    {/* The stylesheet shows one: the field where the header has room for its words, and else the icon. */}
    <CommandTrigger {...both} className="site-search-trigger" label="Search" shortcut={shortcut} size="md" />
    <Button {...both} className="site-search-icon" variant="ghost" size="icon" aria-haspopup="dialog"><Icon as={Search} /></Button>
    {dialog.render({open, setOpen, theme, toggleTheme})}
  </>;
}
