'use client';

import {useState} from 'react';
import {Button, Popover, PopoverTrigger} from '@revido/kit';
import {BrandGuideDialog} from '../brand/brand-guide';
import {useStudio} from '../studio/provider';
import {ThemePanel} from './theme-panel';

export function SiteAppearance() {
  const {brand, setBrand, theme, toggleTheme} = useStudio();
  const [open, setOpen] = useState(false);
  const [adjusting, setAdjusting] = useState(false);

  return <>
    <PopoverTrigger isOpen={open} onOpenChange={setOpen}>
      <Button variant="ghost" size="icon" className="appearance-toggle" aria-label="Customize site theme">
        <span aria-hidden="true" className="theme-dots"><i /><i /><i /><i /></span>
      </Button>
      {/* Theme changes can cancel an exit animation before it releases focus. */}
      {open && <Popover aria-label="Site appearance" size="md" placement="bottom end">
        <div className="site-appearance-content">
          <div>
            <h2>Dress this site</h2>
            <p>One theme changes every component on every page.</p>
          </div>
          <ThemePanel brand={brand} setBrand={setBrand} theme={theme} toggleTheme={toggleTheme} onFineTune={() => {setOpen(false); setAdjusting(true);}} onOpenEditor={() => setOpen(false)} />
        </div>
      </Popover>}
    </PopoverTrigger>
    <BrandGuideDialog isOpen={adjusting} onOpenChange={setAdjusting} value={brand} onChange={setBrand} />
  </>;
}
