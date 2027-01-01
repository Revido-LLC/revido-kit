'use client';

import {useState, type ComponentProps} from 'react';
import {Button, PopoverTrigger} from '@revido/kit';
import type {BrandGuideDialog} from '../brand/brand-guide';
import {laterPart} from '../loading/later-part';
import {useStudio} from '../studio/provider';
import type {AppearancePopoverProps} from './appearance-popover';

const usePopover = laterPart<AppearancePopoverProps>(() => import('./appearance-popover').then(({AppearancePopover}) => AppearancePopover));
const useGuide = laterPart<ComponentProps<typeof BrandGuideDialog>>(() => import('../brand/brand-guide').then(({BrandGuideDialog: Dialog}) => Dialog), {isRare: true});

export function SiteAppearance() {
  const {brand, setBrand} = useStudio();
  const [open, setOpen] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const popover = usePopover();
  const guide = useGuide();

  return <>
    <PopoverTrigger isOpen={open} onOpenChange={next => next ? popover.open(() => {setOpen(true); guide.prepare();}) : setOpen(false)}>
      <Button variant="ghost" size="icon" className="appearance-toggle" aria-label="Customize site theme">
        <span aria-hidden="true" className="theme-dots"><i /><i /><i /><i /></span>
      </Button>
      {/* Theme changes can cancel an exit animation before it releases focus. */}
      {open && popover.render({onFineTune: () => {setOpen(false); guide.open(() => setAdjusting(true));}, onOpenEditor: () => setOpen(false)})}
    </PopoverTrigger>
    {guide.render({isOpen: adjusting, onOpenChange: setAdjusting, value: brand, onChange: setBrand})}
  </>;
}
