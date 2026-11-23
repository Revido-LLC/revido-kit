'use client';

import {useState, type CSSProperties} from 'react';
import {Button, Icon, Popover, PopoverTrigger} from '@revido-llc/kit';
import {Moon, SlidersHorizontal, Sun, SwatchBook} from 'lucide-react';
import {brandDirections, guideForDirection, matchingBrandDirection} from '../brand/brand-directions';
import {BrandGuideDialog} from '../brand/brand-guide';
import {useStudio} from '../studio/provider';

export function SiteAppearance() {
  const {brand, setBrand, theme, toggleTheme} = useStudio();
  const [open, setOpen] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const active = matchingBrandDirection(brand);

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
          <div className="site-appearance-presets" role="group" aria-label="Theme presets">
            {brandDirections.map(option => <Button
              key={option.id}
              variant="outline"
              shape="control"
              aria-pressed={active?.id === option.id}
              title={option.description}
              onPress={() => setBrand({...guideForDirection(option, brand), notes: ''})}
            >
              <span aria-hidden="true" className="appearance-swatch" style={{'--swatch': option.accent} as CSSProperties} />
              {option.title}
            </Button>)}
          </div>
          <div className="site-appearance-actions">
            <Button variant="ghost" size="sm" onPress={toggleTheme}>
              <Icon as={theme === 'light' ? Moon : Sun} size="sm" /> {theme === 'light' ? 'Dark mode' : 'Light mode'}
            </Button>
            <Button variant="ghost" size="sm" onPress={() => {setOpen(false); setAdjusting(true);}}>
              <Icon as={SlidersHorizontal} size="sm" /> Fine-tune
            </Button>
            <Button variant="ghost" size="sm" disabled={!brand} onPress={() => setBrand(null)}>Reset style</Button>
          </div>
        </div>
      </Popover>}
    </PopoverTrigger>
    <BrandGuideDialog isOpen={adjusting} onOpenChange={setAdjusting} value={brand} onChange={setBrand} />
  </>;
}
