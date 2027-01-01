'use client';

import {useEffect, useState} from 'react';
import {CommandTrigger, formatShortcut, useShortcut} from '@revido/kit';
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

  return <>
    <CommandTrigger
      className="site-search-trigger"
      label="Search"
      aria-label="Search site"
      aria-expanded={open}
      aria-keyshortcuts={shortcut.startsWith('⌘') ? 'Meta+K' : 'Control+K'}
      shortcut={shortcut}
      size="md"
      onPress={() => dialog.open(() => setOpen(true))}
    />
    {dialog.render({open, setOpen, theme, toggleTheme})}
  </>;
}
