import type {CSSProperties} from 'react';
import {Button, Icon} from '@revido/kit';
import {Moon, SlidersHorizontal, Sun} from 'lucide-react';
import {brandDirections, guideForDirection, matchingBrandDirection} from '../brand/brand-directions';
import {DEFAULT_GUIDE, type BrandGuide} from '../brand/brand-model';

/** What the site is currently shown in, for a short status line. */
export function appearanceLabel(brand: BrandGuide | null): string {
  if (!brand) return 'Kit default';
  return matchingBrandDirection(brand)?.title ?? 'Custom theme';
}

interface Swatch {accent: string; stage: string; neutral: string; radius: number}

/**
 * The Kit's own brand-500, brand-300 and gray-100 (src/generated/tokens.css), fixed here on purpose: the live
 * --primary already shows whichever preset is applied, so it cannot preview the default.
 */
const KIT_SWATCH: Swatch = {accent: 'oklch(0.548 0.205 269.41)', stage: 'oklch(0.79 0.1055 269.41)', neutral: 'oklch(0.95 0.0029 75)', radius: DEFAULT_GUIDE.radiusCard};

/** A small tile in the preset's colors, drawn at the preset's card radius, so each choice previews its look. */
function PresetSwatch({swatch}: {swatch: Swatch}) {
  const style = {'--swatch': swatch.accent, '--swatch-stage': swatch.stage, '--swatch-neutral': swatch.neutral, '--swatch-radius': `${swatch.radius}px`} as CSSProperties;
  return <span aria-hidden="true" className="appearance-swatch" style={style} />;
}

interface AppearancePanelProps {
  brand: BrandGuide | null;
  setBrand: (brand: BrandGuide | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onFineTune: () => void;
  /** For a toolbar with little room: the mode switch is icon-only and Fine-tune drops its label on narrow screens. */
  compact?: boolean;
}

/**
 * The site's appearance controls, shared by the navigation popover and the components toolbar. Presentational: the
 * saved brand lives in the studio provider, which already writes its theme variables onto the page.
 *
 * The Kit default is a preset like the others, so going back to it is one press and there is no reset that sits
 * disabled most of the time. A hand-tuned style shows as a pressed Custom choice that reopens Fine-tune.
 */
export function AppearancePanel({brand, setBrand, theme, toggleTheme, onFineTune, compact = false}: AppearancePanelProps) {
  const active = matchingBrandDirection(brand);
  const custom = Boolean(brand) && !active;
  const nextMode = theme === 'light' ? 'Dark mode' : 'Light mode';
  return <>
    <div className="site-appearance-presets" role="group" aria-label="Theme presets">
      <Button variant="outline" shape="control" aria-pressed={!brand} aria-label="Kit default" title="The Kit without a theme" data-preset="kit" onPress={() => setBrand(null)}>
        <PresetSwatch swatch={KIT_SWATCH} />
        <span className="appearance-name">Kit</span>
      </Button>
      {brandDirections.map(option => <Button
        key={option.id}
        variant="outline"
        shape="control"
        aria-pressed={active?.id === option.id}
        aria-label={option.title}
        title={option.description}
        data-preset={option.id}
        onPress={() => setBrand({...guideForDirection(option, brand), notes: ''})}
      >
        <PresetSwatch swatch={{accent: option.accent, stage: option.stage, neutral: option.neutral, radius: option.radius[1]}} />
        <span className="appearance-name">{option.title}</span>
      </Button>)}
      {custom && brand && <Button variant="outline" shape="control" aria-pressed aria-label="Custom theme" title="Your fine-tuned theme. Press to adjust it." data-preset="custom" onPress={onFineTune}>
        <PresetSwatch swatch={{accent: brand.brand || KIT_SWATCH.accent, stage: brand.brand ? `color-mix(in oklch, ${brand.brand} 45%, white)` : KIT_SWATCH.stage, neutral: brand.gray || KIT_SWATCH.neutral, radius: brand.radiusCard}} />
        <span className="appearance-name">Custom</span>
      </Button>}
    </div>
    <div className="site-appearance-actions">
      {compact
        ? <Button variant="ghost" size="icon" aria-label={nextMode} title={nextMode} onPress={toggleTheme}><Icon as={theme === 'light' ? Moon : Sun} size="sm" /></Button>
        : <Button variant="ghost" size="sm" onPress={toggleTheme}><Icon as={theme === 'light' ? Moon : Sun} size="sm" /> {nextMode}</Button>}
      <Button variant="ghost" size="sm" aria-label="Fine-tune" title="Fine-tune colors, type and corners" onPress={onFineTune}>
        <Icon as={SlidersHorizontal} size="sm" /> <span className="appearance-action-label">Fine-tune</span>
      </Button>
    </div>
  </>;
}
