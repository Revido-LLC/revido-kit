import type {CSSProperties} from 'react';
import {Button, Icon} from '@revido/kit';
import {Moon, RotateCcw, SlidersHorizontal, Sun} from 'lucide-react';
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
  /** Icon-only actions, for a toolbar with little room. The popover shows them as text. */
  compact?: boolean;
}

/**
 * The site's appearance controls, shared by the navigation popover and the components toolbar. Presentational: the
 * saved brand lives in the studio provider, which already writes its theme variables onto the page.
 */
export function AppearancePanel({brand, setBrand, theme, toggleTheme, onFineTune, compact = false}: AppearancePanelProps) {
  const active = matchingBrandDirection(brand);
  return <>
    <div className="site-appearance-presets" role="group" aria-label="Theme presets">
      {brandDirections.map(option => <Button
        key={option.id}
        variant="outline"
        shape="control"
        aria-pressed={active?.id === option.id}
        aria-label={option.title}
        title={option.description}
        onPress={() => setBrand({...guideForDirection(option, brand), notes: ''})}
      >
        <span aria-hidden="true" className="appearance-swatch" style={{'--swatch': option.accent} as CSSProperties} />
        <span className="appearance-name">{option.title}</span>
      </Button>)}
    </div>
    <div className="site-appearance-actions">
      {compact ? <>
        <Button variant="ghost" size="icon" aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'} title={theme === 'light' ? 'Dark mode' : 'Light mode'} onPress={toggleTheme}>
          <Icon as={theme === 'light' ? Moon : Sun} size="sm" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Fine-tune" title="Fine-tune" onPress={onFineTune}>
          <Icon as={SlidersHorizontal} size="sm" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Reset style" title="Reset style" disabled={!brand} onPress={() => setBrand(null)}>
          <Icon as={RotateCcw} size="sm" />
        </Button>
      </> : <>
        <Button variant="ghost" size="sm" onPress={toggleTheme}>
          <Icon as={theme === 'light' ? Moon : Sun} size="sm" /> {theme === 'light' ? 'Dark mode' : 'Light mode'}
        </Button>
        <Button variant="ghost" size="sm" onPress={onFineTune}>
          <Icon as={SlidersHorizontal} size="sm" /> Fine-tune
        </Button>
        <Button variant="ghost" size="sm" disabled={!brand} onPress={() => setBrand(null)}>Reset style</Button>
      </>}
    </div>
  </>;
}
