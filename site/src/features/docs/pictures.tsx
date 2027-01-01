'use client';

import {useMemo, useState, type CSSProperties, type ReactNode} from 'react';
import {ColorPicker, KitThemeScope, Link, SegmentedControl} from '@revido/kit';
import {clampToSrgb, createKitThemeSnapshot, createTheme, scaleEntries, type Mode} from '@revido/kit/tokens';
import {importText, scriptText} from '../playground/export-theme';
import {useStudio} from '../studio/provider';
import {FIRST_BRAND, useBrand} from './choices';
import {Code} from './code';
import FirstScreen from './first-screen';
import {ENGLISH, Sample, type SampleWords} from './sample';
import styles from './docs.module.css';

const themeOf = (brand: string) => createTheme({name: 'docs', colors: {brand}});

/** Gives a part of the page the color chosen in the step about colors. */
function Branded({mode, className, children}: {mode?: Mode; className?: string; children: ReactNode}) {
  const [brand] = useBrand();
  const {theme: current} = useStudio();
  const snapshot = useMemo(() => createKitThemeSnapshot(themeOf(brand), mode ?? current), [brand, mode, current]);
  return <KitThemeScope theme={snapshot} className={className}>{children}</KitThemeScope>;
}

/** What somebody has after a step: real parts to use, with one line that says what to look at. */
function Picture({caption, controls, children}: {caption: ReactNode; controls?: ReactNode; children: ReactNode}) {
  return <figure className={styles.picture}>
    <figcaption className={styles.caption}>{caption}</figcaption>
    {controls}
    {children}
  </figure>;
}

export function StartPicture() {
  return <Picture caption="Now you have the Kit's own look. Try it: these are real components."><Sample /></Picture>;
}

const BRANDS = [
  {value: FIRST_BRAND, label: 'Teal'},
  {value: '#B3264F', label: 'Raspberry'},
  {value: '#6D28D9', label: 'Violet'},
  {value: '#C2410C', label: 'Orange'},
] as const;
const OPTIONS = BRANDS.map(({value, label}) => ({value: value as string, label, leading: {kind: 'color' as const, color: value}}));
const OWN = 'own';

/** Choose a color: the picture, the shades and the code to copy change with it. */
export function ColorStep() {
  const [brand, setBrand] = useBrand();
  const [own, setOwn] = useState('#2563EB');
  const shades = useMemo(() => scaleEntries(themeOf(brand)).filter(({name}) => name.startsWith('brand-')), [brand]);
  const address = brand.slice(1);
  const pick = (hex: string) => {setOwn(hex); setBrand(hex);};
  return <>
    <Picture
      caption="Try a color. The code and the pictures below follow."
      controls={<div className={styles.choose}>
        <div className={styles.track}><SegmentedControl
          aria-label="Brand color"
          value={BRANDS.some(({value}) => value === brand) ? brand : OWN}
          onChange={value => setBrand(value === OWN ? own : value)}
          options={[...OPTIONS, {value: OWN, label: 'Your own', leading: {kind: 'color', color: own}}]}
        /></div>
        <ColorPicker aria-label="Your own brand color" value={brand} onChange={pick} />
      </div>}
    >
      <Branded className={styles.scope}><Sample /></Branded>
      <div className={styles.shades} role="img" aria-label={`The ${shades.length} shades the Kit makes from ${brand}`}>
        {shades.map(({name, value}) => <span key={name} style={{'--shade': clampToSrgb(value)} as CSSProperties} />)}
      </div>
    </Picture>
    <Code label="theme script" file="scripts/kit-theme.mjs" lang="tsx">{scriptText({'colors.brand': brand}).replace(/^.*\n/, '')}</Code>
    <Code label="theme command" file="Run it, and again when a color changes" lang="bash">node scripts/kit-theme.mjs</Code>
    <Code label="global stylesheet with your theme" file="src/app/globals.css" lang="css" added={[3]}>{importText().replace(/^.*\n/, '')}</Code>
    <p className={styles.text}><Link href={`/colors?colors.brand=${address}`}>See every shade of this color</Link>, or <Link href={`/playground?colors.brand=${address}`}>change corners, depth and font too</Link> in the theme editor.</p>
  </>;
}

export function FirstScreenPicture() {
  return <figure className={styles.poster}>
    <figcaption className={styles.caption}>Add an order, or sort by customer. It has the color you chose.</figcaption>
    <Branded className={styles.window}><FirstScreen /></Branded>
  </figure>;
}

export function DarkPicture() {
  return <figure className={styles.modes}>
    <figcaption className="sr-only">The same card in light and in dark</figcaption>
    <Branded mode="light" className={styles.mode}><Sample short /></Branded>
    <Branded mode="dark" className={styles.mode}><Sample short /></Branded>
  </figure>;
}

const DUTCH: SampleWords = {
  locale: 'nl-NL', dir: 'ltr', messages: {'Increase {label}': '{label} verhogen', 'Decrease {label}': '{label} verlagen'},
  order: 'Bestelling PS-104', flowers: 'Winterwit, groot', delivery: 'Bezorging', total: 'Totaal', isNew: 'Nieuw', isPacked: 'Ingepakt', pack: 'Markeer als ingepakt', unpack: 'Weer uitpakken',
  change: 'Bestelling wijzigen', bunches: 'Bossen', time: 'Bezorgtijd', morning: 'Ochtend', afternoon: 'Middag', evening: 'Avond', note: 'Handgeschreven kaartje toevoegen', save: 'Wijzigingen opslaan', saved: 'Opgeslagen',
};
const ARABIC: SampleWords = {
  locale: 'ar-EG', dir: 'rtl', messages: {'Increase {label}': 'زيادة {label}', 'Decrease {label}': 'تقليل {label}'},
  order: 'الطلب PS-104', flowers: 'أبيض شتوي، كبير', delivery: 'التوصيل', total: 'الإجمالي', isNew: 'جديد', isPacked: 'تم التغليف', pack: 'تحديد كمغلّف', unpack: 'إلغاء التغليف',
  change: 'تعديل الطلب', bunches: 'الباقات', time: 'وقت التوصيل', morning: 'صباحًا', afternoon: 'بعد الظهر', evening: 'مساءً', note: 'إضافة بطاقة بخط اليد', save: 'حفظ التغييرات', saved: 'تم الحفظ',
};
const LANGUAGES = {ar: ARABIC, nl: DUTCH, en: ENGLISH} as const;
type Language = keyof typeof LANGUAGES;

export function LanguagePicture() {
  const [language, setLanguage] = useState<Language>('ar');
  return <Picture
    caption="Dates, amounts and the reading direction follow the language."
    controls={<div className={styles.choose}><SegmentedControl aria-label="Language of the sample" value={language} onChange={setLanguage} options={[{value: 'ar', label: 'العربية'}, {value: 'nl', label: 'Nederlands'}, {value: 'en', label: 'English'}]} /></div>}
  >
    <Branded className={styles.scope}><Sample key={language} words={LANGUAGES[language]} /></Branded>
  </Picture>;
}
