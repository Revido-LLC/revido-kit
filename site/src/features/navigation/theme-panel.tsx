import type {CSSProperties} from 'react';
import {Button, Icon, RadioCard, RadioCardGroup, SegmentedControl} from '@revido/kit';
import {Moon, SlidersHorizontal, Sun} from 'lucide-react';
import {brandDirections, guideForDirection, matchingBrandDirection} from '../brand/brand-directions';
import {DEFAULT_GUIDE, type BrandGuide} from '../brand/brand-model';

interface Look {accent: string; stage: string; neutral: string; radius: number}
// The Kit's own colors, fixed on purpose: the live tokens already show whichever theme is on.
const KIT_LOOK: Look = {accent: 'oklch(0.548 0.205 269.41)', stage: 'oklch(0.79 0.1055 269.41)', neutral: 'oklch(0.95 0.0029 75)', radius: DEFAULT_GUIDE.radiusCard};

const MODES = [
  {value: 'light' as const, label: 'Light', leading: {kind: 'icon' as const, icon: <Sun />}},
  {value: 'dark' as const, label: 'Dark', leading: {kind: 'icon' as const, icon: <Moon />}},
];

/** A tiny app in the theme's own colors and corners: a card with a title, a line of text and a button. */
function ThemePicture({look}: {look: Look}) {
  const style = {'--look-accent': look.accent, '--look-stage': look.stage, '--look-neutral': look.neutral, '--look-radius': `${look.radius}px`} as CSSProperties;
  return <span aria-hidden="true" className="theme-picture" style={style}><span><i /><i /><b /></span></span>;
}

interface ThemePanelProps {
  brand: BrandGuide | null;
  setBrand: (brand: BrandGuide | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onFineTune: () => void;
  onOpenEditor: () => void;
}

/** The themes this site can wear. Choosing one repaints the whole site at once, so the page behind is the preview. */
export function ThemePanel({brand, setBrand, theme, toggleTheme, onFineTune, onOpenEditor}: ThemePanelProps) {
  const active = matchingBrandDirection(brand);
  const value = !brand ? 'kit' : active?.id ?? 'custom';
  function choose(id: string) {
    if (id === 'kit') setBrand(null);
    const option = brandDirections.find(direction => direction.id === id);
    if (option) setBrand({...guideForDirection(option, brand), notes: ''});
  }
  return <>
    <RadioCardGroup aria-label="Theme" value={value} onChange={choose}>
      <RadioCard value="kit" title="Kit default" description="Blue, calm, balanced" leading={<ThemePicture look={KIT_LOOK} />} />
      {brandDirections.map(option => <RadioCard key={option.id} value={option.id} title={option.title} description={option.description} leading={<ThemePicture look={{...option, radius: option.radius[1]}} />} />)}
      {value === 'custom' && brand && <RadioCard value="custom" title="Your own" description="Fine-tuned by you" leading={<ThemePicture look={{accent: brand.brand || KIT_LOOK.accent, stage: brand.brand ? `color-mix(in oklch, ${brand.brand} 45%, white)` : KIT_LOOK.stage, neutral: brand.gray || KIT_LOOK.neutral, radius: brand.radiusCard}} />} />}
    </RadioCardGroup>
    <SegmentedControl aria-label="Light or dark" value={theme} onChange={next => {if (next !== theme) toggleTheme();}} options={MODES} />
    <div className="theme-panel-actions">
      <Button variant="ghost" size="sm" onPress={onFineTune}><Icon as={SlidersHorizontal} size="sm" />Fine-tune</Button>
      <Button variant="ghost" size="sm" href="/playground" onPress={onOpenEditor}>Open the theme editor</Button>
    </div>
  </>;
}
