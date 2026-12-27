'use client';

import {useMemo} from 'react';
import {Button, Icon} from '@revido/kit';
import {revidoTheme} from '@revido/kit/tokens';
import {ArrowRight} from 'lucide-react';
import {themeFromGuide} from '../brand/brand-model';
import {ScaleStrip} from '../colors/scale-strip';
import {lookSearch, scalesOf} from '../colors/scales';
import {withColor} from '../playground/choices';
import {useStudio} from '../studio/provider';
import styles from './home-sections.module.css';

/** What the Kit makes from the site's current colors, so a preset picked above changes it too. */
export function ColorsSection() {
  const {brand: guide} = useStudio();
  const scales = useMemo(() => scalesOf(guide ? themeFromGuide(guide) : revidoTheme), [guide]);
  const look = {...(guide?.brand && withColor({}, 'colors.brand', guide.brand)), ...(guide?.gray && withColor({}, 'colors.gray', guide.gray))};
  return <section className={styles.colors} aria-labelledby="home-colors-title">
    <div className={styles.inner}>
      <header className={styles.sectionHead}>
        <div className={styles.intro}>
          <h2 id="home-colors-title">Choose a few colors. Get everything.</h2>
          <p>Pick a brand color. The Kit makes every shade, hover, border and text color from it, readable in light and dark.</p>
        </div>
        <Button href={`/colors${lookSearch(look)}`} variant="outline" shape="control">Choose your colors <Icon as={ArrowRight} size="sm" /></Button>
      </header>
      <div className={styles.scales}>{scales.slice(0, 2).map(scale => <div key={scale.path}><h3>{scale.label}</h3><ScaleStrip scale={scale} /></div>)}</div>
    </div>
  </section>;
}
