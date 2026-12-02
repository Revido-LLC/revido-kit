'use client';

import {useState} from 'react';
import {Button, Icon, Popover, PopoverTrigger} from '@revido/kit';
import {SwatchBook} from 'lucide-react';
import {BrandGuideDialog} from '../brand/brand-guide';
import {useStudio} from '../studio/provider';
import {AppearancePanel} from './appearance-panel';

export function SiteAppearance() {
  const {brand, setBrand, theme, toggleTheme} = useStudio();
  const [open, setOpen] = useState(false);
  const [adjusting, setAdjusting] = useState(false);

  return <>
    <PopoverTrigger isOpen={open} onOpenChange={setOpen}>
      <Button variant="ghost" size="icon" className="appearance-toggle" aria-label="Customize site theme">
        <Icon as={SwatchBook} />
      </Button>
      {/* Theme changes can cancel an exit animation before it releases focus. */}
      {open && <Popover aria-label="Site appearance" size="md" placement="bottom end">
        <div className="site-appearance-content">
          <div>
            <h2>Site appearance</h2>
            <p>Try a Kit theme across this site.</p>
          </div>
          <AppearancePanel brand={brand} setBrand={setBrand} theme={theme} toggleTheme={toggleTheme} onFineTune={() => {setOpen(false); setAdjusting(true);}} />
        </div>
      </Popover>}
    </PopoverTrigger>
    <BrandGuideDialog isOpen={adjusting} onOpenChange={setAdjusting} value={brand} onChange={setBrand} />
  </>;
}
