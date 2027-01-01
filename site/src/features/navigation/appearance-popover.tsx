'use client';

import {Popover} from '@revido/kit';
import {useStudio} from '../studio/provider';
import {ThemePanel} from './theme-panel';

export interface AppearancePopoverProps {onFineTune: () => void; onOpenEditor: () => void}

export function AppearancePopover(actions: AppearancePopoverProps) {
  const {brand, setBrand, theme, toggleTheme} = useStudio();
  return <Popover aria-label="Site appearance" size="md" placement="bottom end">
    <div className="site-appearance-content">
      <div>
        <h2>Choose a theme for this site</h2>
        <p>One theme changes every component on every page.</p>
      </div>
      <ThemePanel brand={brand} setBrand={setBrand} theme={theme} toggleTheme={toggleTheme} {...actions} />
    </div>
  </Popover>;
}
