'use client';

import {memo, type ReactNode} from 'react';
import {Avatar, Badge, BarChart, Button, Callout, Card, ChatBubble, ChatThread, KitThemeScope, Link, Switch, TextField} from '@revido/kit';
import {createKitThemeSnapshot, type KitThemeSnapshot, type Mode, type ThemeInput} from '@revido/kit/tokens';
import {ReleaseScreen} from './release-screen';
import styles from './color-preview.module.css';

/** A theme in both modes, made once for every preview on the page. */
export type BothModes = Record<Mode, KitThemeSnapshot>;
export const bothModes = (theme: ThemeInput): BothModes => ({light: createKitThemeSnapshot(theme, 'light'), dark: createKitThemeSnapshot(theme, 'dark')});

/** One mode around fixed parts: a new color changes only the variables, so nothing inside renders again. */
export function Themed({theme, label, className, children}: {theme: KitThemeSnapshot; label: string; className?: string; children: ReactNode}) {
  return <KitThemeScope theme={theme} className="min-w-0"><section aria-label={label} className={className}>{children}</section></KitThemeScope>;
}

const Screen = memo(ReleaseScreen);
/** A whole page of an app in the chosen colors, beside the control. */
export const AppPreview = memo(function AppPreview({theme}: {theme: KitThemeSnapshot}) {
  return <Themed theme={theme} label="Trailhead, a sample app in your colors" className={styles.window}><Screen /></Themed>;
});

/** The same page twice. All of it is ordinary Kit code, without a color of its own. */
export const ModePreview = memo(function ModePreview({modes}: {modes: BothModes}) {
  return <div className={styles.modes}>
    <Themed theme={modes.light} label="Light mode" className={styles.mode}><Order mode="light" /></Themed>
    <Themed theme={modes.dark} label="Dark mode" className={styles.mode}><Order mode="dark" /></Themed>
  </div>;
});

const SALES = [['Mon', 18], ['Tue', 24], ['Wed', 21], ['Thu', 32], ['Fri', 46], ['Sat', 58]].map(([label, value]) => ({label: String(label), value: Number(value)}));
const Order = memo(function Order({mode}: {mode: Mode}) {
  return <>
    <h3>{mode === 'light' ? 'Light' : 'Dark'}</h3>
    <Card padding="lg"><div className={styles.order}>
      <div className={styles.line}><span className={styles.who}><Avatar name="Maya Fontaine" size="lg" /><span><strong>Order 20418</strong><span>Maya Fontaine, peonies</span></span></span><Badge tone="info">On its way</Badge></div>
      <TextField label="Address" defaultValue="Rue des Lilas 12" />
      <Switch defaultSelected>Send a text on arrival</Switch>
      <div className={styles.actions}><Button>Save changes</Button><Button variant="secondary">Add a card</Button><Button variant="danger">Cancel order</Button></div>
    </div></Card>
    <ChatThread aria-label="Messages" messageIds={[`in-${mode}`, `out-${mode}`]} className={styles.chat}>
      <ChatBubble messageId={`in-${mode}`} sender="Maya" direction="in" time="10:42" text="Can I still change the address?" />
      <ChatBubble messageId={`out-${mode}`} sender="You" direction="out" time="10:43" text="Yes, I just changed it. They arrive tomorrow." status="read" />
    </ChatThread>
    <Callout tone="success" density="compact" title="Address changed">The driver has the new one. <Link href="#light-and-dark">See the route</Link></Callout>
    <BarChart title="Orders this week" data={SALES} />
  </>;
});
