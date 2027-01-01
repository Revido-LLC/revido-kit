'use client';

import {lazy, memo, useDeferredValue, useMemo, useState} from 'react';
import {KitThemeScope, PageInset} from '@revido/kit';
import {createKitThemeSnapshot, type Mode} from '@revido/kit/tokens';
import '../../playground/font-files';
import {DEFAULT_STATE, serializePlayground, themeFromLook} from '../../playground/model';
import {UseThemeDialog} from '../../playground/theme-dialogs';
import {useStudio} from '../../studio/provider';
import {SAMPLES, themeValuesOf} from './looks';
import {ThemeBar} from './theme-bar';
import {Later, Tile} from './tile';
import {Code, Delivery, DeliveryTime, GiftCard, Invoice, Money, NextVisit, Notices, Settings, Setup, Team} from './tiles/small';
import {Files} from './tiles/files';
import {Sound} from './tiles/sound';
import styles from './wall.module.css';

const Booking = lazy(() => import('./tiles/booking'));
const Chat = lazy(() => import('./tiles/chat'));
const Hours = lazy(() => import('./tiles/hours'));
const MoneyChart = lazy(() => import('./tiles/money').then(({MoneyChart: tile}) => ({default: tile})));
const Payments = lazy(() => import('./tiles/money').then(({Payments: tile}) => ({default: tile})));
const Tasks = lazy(() => import('./tiles/work').then(({Tasks: tile}) => ({default: tile})));
const Commands = lazy(() => import('./tiles/work').then(({Commands: tile}) => ({default: tile})));

/** The tiles never depend on the theme, so a new one only changes the variables around them. */
const Tiles = memo(function Tiles() {
  return <div className={styles.ground}><div className={styles.wall}>
    <div className={styles.block}>
      <Tile label="Booking a visit" parts={[['Calendar', 'calendar'], ['TimeSlotPicker', 'time-slot-picker']]}><Later tile={Booking} room={[732, 454, 454, 454]} /></Tile>
      <div className={styles.pair}>
        <div className={styles.column}>
          <Tile label="Conversation with a customer" parts={[['ChatThread', 'chat-thread'], ['ChatBubble', 'chat-bubble']]} grows><Later tile={Chat} room={[614, 592, 614, 614]} /></Tile>
        </div>
        <div className={styles.column}>
          <Tile label="Next visit" parts={[['Card', 'card'], ['Button', 'button']]} grows><NextVisit /></Tile>
          <Tile label="Music" parts={[['AudioPlayer', 'audio-player']]}><Sound /></Tile>
          <Tile label="Sign-in code" parts={[['OneTimeCodeField', 'one-time-code-field']]}><Code /></Tile>
        </div>
      </div>
      <Tile label="Opening hours" parts={[['WeeklyHoursEditor', 'weekly-hours-editor']]} grows desktop><Later tile={Hours} room={[500, 500, 500, 500]} /></Tile>
    </div>
    <div className={styles.block}>
      <div className={styles.pair}>
        <Tile label="Money in" parts={[['StatCard', 'stat-card']]}><Money of="in" /></Tile>
        <Tile label="Money out" parts={[['StatCard', 'stat-card']]} desktop><Money of="out" /></Tile>
      </div>
      <Tile label="Money by month" parts={[['ComboChart', 'combo-chart'], ['SegmentedControl', 'segmented-control']]}><Later tile={MoneyChart} room={[346, 362, 362, 362]} /></Tile>
      <div className={styles.pair}>
        <div className={styles.column}>
          <Tile label="Commands" parts={[['Command', 'command']]} grows desktop><Later tile={Commands} room={[359, 359, 359, 359]} /></Tile>
          <Tile label="People" parts={[['AvatarGroup', 'avatar-group']]}><Team /></Tile>
        </div>
        <div className={styles.column}>
          <Tile label="Tasks" parts={[['KanbanColumn', 'kanban-column'], ['Menu', 'menu']]} grows desktop><Later tile={Tasks} room={[537, 537, 537, 537]} /></Tile>
        </div>
      </div>
      <Tile label="Payments" parts={[['DataTable', 'data-table'], ['Status', 'status']]} grows desktop><Later tile={Payments} room={[503, 503, 503, 503]} /></Tile>
    </div>
    <div className={styles.rail}>
      <Tile label="Setup" parts={[['SetupChecklist', 'setup-checklist']]}><Setup /></Tile>
      <Tile label="Files" parts={[['FileDropZone', 'file-drop-zone'], ['AttachmentList', 'attachment-list']]} grows><Files /></Tile>
      <Tile label="Invoice" parts={[['CurrencyField', 'currency-field'], ['NumberField', 'number-field']]}><Invoice /></Tile>
      <Tile label="Gift card" parts={[['ColorPicker', 'color-picker']]}><GiftCard /></Tile>
    </div>
    <div className={styles.row}>
      <Tile label="Order" parts={[['Timeline', 'timeline'], ['Meter', 'meter']]} desktop><Delivery /></Tile>
      <Tile label="Filters" parts={[['Slider', 'slider'], ['Switch', 'switch']]}><Settings /></Tile>
      <Tile label="Notices" parts={[['Notice', 'notice']]} desktop><Notices /></Tile>
      <Tile label="Delivery time" parts={[['RadioCard', 'radio-card']]} desktop><DeliveryTime /></Tile>
    </div>
  </div></div>;
});

export function ComponentWall({components}: {components: number}) {
  const {theme: siteMode} = useStudio();
  const [look, setLook] = useState(SAMPLES[0]);
  const [chosenMode, setMode] = useState<Mode | null>(null);
  const [isCodeOpen, setCodeOpen] = useState(false);
  const mode = chosenMode ?? siteMode;
  // The bar answers at once; while somebody drags, the wall skips colors it has no time for.
  const shown = useDeferredValue(look);
  const values = useMemo(() => themeValuesOf(shown), [shown]);
  const theme = useMemo(() => createKitThemeSnapshot(themeFromLook(values, 'wall'), mode), [values, mode]);
  return <section className={styles.section} aria-labelledby="home-wall-title">
    <PageInset className={styles.head}>
      <h2 id="home-wall-title">Choose a few colors. Get everything.</h2>
      <p>One theme drives all {components} components. Change it here, then use what you see: every part below is live.</p>
    </PageInset>
    <ThemeBar look={look} onLook={setLook} mode={mode} onMode={setMode} onCode={() => setCodeOpen(true)} />
    <KitThemeScope theme={theme} className={styles.scope}><Tiles /></KitThemeScope>
    <UseThemeDialog isOpen={isCodeOpen} onOpenChange={setCodeOpen} look={values} name="" link={() => `${location.origin}/playground${serializePlayground({...DEFAULT_STATE, look: values, mode})}`} />
  </section>;
}
