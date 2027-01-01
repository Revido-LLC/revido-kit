'use client';

import {useEffect, useMemo, useRef, useState, type ComponentProps} from 'react';
import {Icon, KitThemeScope, ResizableGroup, ResizableHandle, ResizablePanel, SegmentedControl, Slider, Switch} from '@revido/kit';
import {createKitThemeSnapshot, createTheme, type Mode} from '@revido/kit/tokens';
import {ChevronsLeftRight, Monitor, Smartphone, Tablet} from 'lucide-react';
import '../../playground/font-files';
import {fontTheme} from '../../playground/fonts';
import {InvoicesApp} from './invoices-app';
import {changesAt, GAP, REST, MIN_WIDTH, type Device, WIDTHS, deviceAt, SLIDER_MAX} from './widths';
import styles from './pull-the-edge.module.css';

const theme = (mode: Mode) => createKitThemeSnapshot(createTheme({
  name: 'tally', font: fontTheme('ibm-plex-sans'), colors: {brand: '#C3EC4B', gray: '#8E938A'},
  radius: {control: 6, card: 8, dialog: 10, button: 6, badge: 4}, density: 'compact',
}), mode);
const LIGHT = theme('light');
const DARK = theme('dark');
// Lime switches would disappear on the lime poster: the controls take its ink as their color.
const CONTROLS = createKitThemeSnapshot(createTheme({name: 'tally-controls', font: fontTheme('ibm-plex-sans'), colors: {brand: '#1B2203', gray: '#8E938A'}, radius: {control: 6, button: 6}}), 'light');
const DEVICES = [
  {value: 'phone', label: 'Phone', leading: {kind: 'icon', icon: <Icon as={Smartphone} tone="inherit" />}},
  {value: 'tablet', label: 'Tablet', leading: {kind: 'icon', icon: <Icon as={Tablet} tone="inherit" />}},
  {value: 'desktop', label: 'Desktop', leading: {kind: 'icon', icon: <Icon as={Monitor} tone="inherit" />}},
] as const;
type PanelRef = NonNullable<Extract<ComponentProps<typeof ResizablePanel>['panelRef'], {current: unknown}>['current']>;

export function PullTheEdge() {
  const [dark, setDark] = useState(false);
  const [arabic, setArabic] = useState(false);
  const [dense, setDense] = useState(false);
  const [room, setRoom] = useState(0);
  const [hasHandle, setHasHandle] = useState(true);
  const [width, setWidth] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<PanelRef | null>(null);
  const frame = useRef(0);

  useEffect(() => {
    const element = stage.current!;
    const wide = window.matchMedia('(min-width: 1100px)');
    const measure = () => setRoom(element.clientWidth);
    const swap = () => setHasHandle(wide.matches);
    measure();
    swap();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    wide.addEventListener('change', swap);
    return () => {observer.disconnect(); wide.removeEventListener('change', swap); cancelAnimationFrame(frame.current);};
  }, []);

  // Without the handle the screen starts at the width there is; with it, the panel reports its own.
  useEffect(() => {if (!hasHandle) setWidth(null);}, [hasHandle]);

  /** Moves the edge the way a hand would, so every step between two layouts is seen. */
  function glide(device: Device) {
    cancelAnimationFrame(frame.current);
    const from = shown;
    const to = device === 'desktop' ? (hasHandle ? room - GAP - REST : SLIDER_MAX) : WIDTHS[device];
    const put = (next: number) => hasHandle ? panel.current?.resize(Math.round(next) + GAP) : setWidth(Math.round(next));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void put(to);
    const start = performance.now();
    const step = (now: number) => {
      const time = Math.min(1, (now - start) / 420);
      put(from + (to - from) * (1 - (1 - time) ** 4));
      if (time < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }

  const shown = width ?? (hasHandle ? Math.max(MIN_WIDTH, room - GAP - REST) : room);
  const zoom = hasHandle || !room ? 1 : Math.min(1, room / shown);
  // Zoomed out, the window keeps the shape of a desktop screen instead of a tall strip.
  const height = Math.min(600, 820 * zoom);
  const app = useMemo(() => <InvoicesApp language={arabic ? 'ar' : 'en'} dense={dense} />, [arabic, dense]);
  const screen = <KitThemeScope theme={dark ? DARK : LIGHT} className={styles.scope}>
    <div className={styles.window} data-window role="group" aria-label="Tally invoices, a sample app you can use">{app}</div>
  </KitThemeScope>;
  // Before the window is measured nothing here is known, but it keeps its room.
  const facts = <div className={styles.facts}>
    <p className={styles.number}>{room ? shown : '\u00a0'}<span> px wide</span></p>
    <ul className={room ? undefined : styles.unknown}>{changesAt(shown).map(change => <li key={change}>{change}</li>)}</ul>
  </div>;

  return <section className={styles.section} aria-labelledby="pull-title">
    <div className={styles.intro}>
      <h2 id="pull-title" tabIndex={-1}>Pull the edge.</h2>
      <p>This screen is written once. Make it narrow: the table becomes a list, the filters fold into one button and the details get the whole window.</p>
    </div>
    <div className={styles.poster}>
      {/* eslint-disable-next-line revido-kit/no-kit-restyle -- the controls stand on the poster, and a scope has no prop to leave out its background */}
      <KitThemeScope theme={CONTROLS} className="bg-transparent"><div className={styles.controls}>
        <SegmentedControl<Device | ''> aria-label="Width of the screen" size="lg" value={room ? deviceAt(shown) : ''} onChange={device => {if (device) glide(device);}} options={DEVICES} />
        <div className={styles.switches} role="group" aria-label="Look of the screen">
          <Switch size="lg" isSelected={dark} onChange={setDark}>Dark</Switch>
          <Switch size="lg" isSelected={arabic} onChange={setArabic}>Arabic, right to left</Switch>
          <Switch size="lg" isSelected={dense} onChange={setDense}>Dense rows</Switch>
        </div>
        <div className={styles.slider}><Slider label="Width" min={MIN_WIDTH} max={SLIDER_MAX} step={10} value={room ? shown : MIN_WIDTH} onChange={next => {cancelAnimationFrame(frame.current); setWidth(Number(next));}} /></div>
      </div></KitThemeScope>
      <div ref={stage} className={styles.stage} style={hasHandle ? undefined : {blockSize: height}}>
        {hasHandle ? <ResizableGroup id="pull-the-edge" style={{overflow: 'visible'}} resizeTargetMinimumSize={{coarse: 48, fine: 28}}>
          <ResizablePanel id="screen" panelRef={panel} defaultSize="100%" minSize={MIN_WIDTH + GAP} style={{overflow: 'visible'}} groupResizeBehavior="preserve-pixel-size"
            onResize={({inPixels}) => setWidth(Math.round(inPixels) - GAP)}>
            <div className={styles.screen}>{screen}</div>
          </ResizablePanel>
          <ResizableHandle id="pull-handle" aria-label="Edge of the screen" aria-valuetext={`${shown} pixels wide`} className={styles.edge}><span className={`${styles.grip} z-raised`}><Icon as={ChevronsLeftRight} tone="inherit" /></span></ResizableHandle>
          <ResizablePanel id="rest" minSize={REST}><div className={styles.beside}>{facts}</div></ResizablePanel>
        </ResizableGroup> : <div className={styles.zoom} style={{inlineSize: shown, blockSize: height / zoom, transform: zoom < 1 ? `scale(${zoom})` : undefined}}>{screen}</div>}
      </div>
      {hasHandle ? null : facts}
    </div>
  </section>;
}
