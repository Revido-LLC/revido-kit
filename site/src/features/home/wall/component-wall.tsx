'use client';

import {memo, useDeferredValue, useMemo, useState} from 'react';
import {Button, KitThemeScope} from '@revido/kit';
import {createKitThemeSnapshot, type Mode} from '@revido/kit/tokens';
import '../../playground/font-files';
import {DEFAULT_STATE, serializePlayground, themeFromLook} from '../../playground/model';
import {UseThemeDialog} from '../../playground/theme-dialogs';
import {useStudio} from '../../studio/provider';
import {SAMPLES, themeValuesOf} from './looks';
import {ThemeBar} from './theme-bar';
import {Tile} from './tile';
import Booking from './tiles/booking';
import Chat from './tiles/chat';
import Hours from './tiles/hours';
import {MoneyChart, Payments} from './tiles/money';
import {Code, Delivery, DeliveryTime, GiftCard, Invoice, Money, NextVisit, Notices, Settings, Setup, Team} from './tiles/small';
import {Files} from './tiles/files';
import {Sound} from './tiles/sound';
import {Commands, Tasks} from './tiles/work';
import styles from './wall.module.css';

/** The tiles never depend on the theme, so a new one only changes the variables around them. */
const Tiles = memo(function Tiles() {
  return <div className={styles.ground}><div className={styles.wall}>
    <div className={styles.block}>
      <Tile label="Booking a visit" parts={[['Calendar', 'calendar'], ['TimeSlotPicker', 'time-slot-picker']]}><Booking /></Tile>
      <div className={styles.pair}>
        <div className={styles.column}>
          <Tile label="Conversation with a customer" parts={[['ChatThread', 'chat-thread'], ['ChatBubble', 'chat-bubble']]} grows><Chat /></Tile>
        </div>
        <div className={styles.column}>
          <Tile label="Next visit" parts={[['Card', 'card'], ['Button', 'button']]} grows><NextVisit /></Tile>
          <Tile label="Music" parts={[['AudioPlayer', 'audio-player']]}><Sound /></Tile>
          <Tile label="Sign-in code" parts={[['OneTimeCodeField', 'one-time-code-field']]}><Code /></Tile>
        </div>
      </div>
      <Tile label="Opening hours" parts={[['WeeklyHoursEditor', 'weekly-hours-editor']]} grows desktop><Hours /></Tile>
    </div>
    <div className={styles.block}>
      <div className={styles.pair}>
        <Tile label="Money in" parts={[['StatCard', 'stat-card']]}><Money of="in" /></Tile>
        <Tile label="Money out" parts={[['StatCard', 'stat-card']]} desktop><Money of="out" /></Tile>
      </div>
      <Tile label="Money by month" parts={[['ComboChart', 'combo-chart'], ['SegmentedControl', 'segmented-control']]}><MoneyChart /></Tile>
      <div className={styles.pair}>
        <div className={styles.column}>
          <Tile label="Commands" parts={[['Command', 'command']]} grows desktop><Commands /></Tile>
          <Tile label="People" parts={[['AvatarGroup', 'avatar-group']]}><Team /></Tile>
        </div>
        <div className={styles.column}>
          <Tile label="Tasks" parts={[['KanbanColumn', 'kanban-column'], ['Menu', 'menu']]} grows desktop><Tasks /></Tile>
        </div>
      </div>
      <Tile label="Payments" parts={[['DataTable', 'data-table'], ['Status', 'status']]} grows desktop><Payments /></Tile>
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
    <header className={styles.head}>
      <h2 id="home-wall-title">Choose a few colors. Get everything.</h2>
      <p>One theme drives all {components} components. Change it here, then use what you see: every part below is live.</p>
    </header>
    <ThemeBar look={look} onLook={setLook} mode={mode} onMode={setMode} onCode={() => setCodeOpen(true)} />
    {/* The wall has over 200 places for the Tab key to stop. `reloadDocument` gives a plain link: the browser itself then moves the focus along. */}
    <div className={styles.examples}><div className={styles.skip}><Button variant="outline" shape="control" href="#pull-title" reloadDocument>Skip the examples</Button></div>
    <KitThemeScope theme={theme} className={styles.scope}><Tiles /></KitThemeScope></div>
    <UseThemeDialog isOpen={isCodeOpen} onOpenChange={setCodeOpen} look={values} name="" link={() => `${location.origin}/playground${serializePlayground({...DEFAULT_STATE, look: values, mode})}`} />
  </section>;
}
