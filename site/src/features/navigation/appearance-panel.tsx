import type {CSSProperties} from 'react';
import {Button, Icon} from '@revido/kit';
import {Moon, SlidersHorizontal, Sun} from 'lucide-react';
import {brandDirections, guideForDirection, matchingBrandDirection} from '../brand/brand-directions';
import type {BrandGuide} from '../brand/brand-model';

/** What the site is currently shown in, for a short status line. */
export function appearanceLabel(brand: BrandGuide | null): string {
  if (!brand) return 'Kit default';
  return matchingBrandDirection(brand)?.title ?? 'Custom style';
}

interface AppearancePanelProps {
  brand: BrandGuide | null;
  setBrand: (brand: BrandGuide | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onFineTune: () => void;
}

/**
 * The site's appearance controls, shared by the navigation popover and the components toolbar. Presentational: the
 * saved brand lives in the studio provider, which already writes its theme variables onto the page.
 */
export function AppearancePanel({brand, setBrand, theme, toggleTheme, onFineTune}: AppearancePanelProps) {
  const active = matchingBrandDirection(brand);
  return <>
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
      <Button variant="ghost" size="sm" onPress={onFineTune}>
        <Icon as={SlidersHorizontal} size="sm" /> Fine-tune
      </Button>
      <Button variant="ghost" size="sm" disabled={!brand} onPress={() => setBrand(null)}>Reset style</Button>
    </div>
  </>;
}
