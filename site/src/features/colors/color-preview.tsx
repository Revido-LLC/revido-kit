'use client';

import {Badge, Button, Callout, Card, ChatBubble, ChatThread, KitThemeScope, Link, StackedBarChart, Switch, TextField} from '@revido/kit';
import {createKitThemeSnapshot, type Mode, type ThemeInput} from '@revido/kit/tokens';
import {useMemo} from 'react';
import styles from './colors.module.css';

const WEEKS = [['W1', 12, 5], ['W2', 16, 7], ['W3', 14, 9], ['W4', 21, 8]].map(([label, repairs, sales]) => ({label: String(label), values: {repairs: Number(repairs), sales: Number(sales)}}));

/** The parts that show a theme's colors best, in one mode. All of it is ordinary Kit code, without a color of its own. */
export function ColorPreview({theme, mode}: {theme: ThemeInput; mode: Mode}) {
  const snapshot = useMemo(() => createKitThemeSnapshot(theme, mode), [theme, mode]);
  return <KitThemeScope theme={snapshot} className={styles.scope}>
    <section aria-label={mode === 'light' ? 'Light mode' : 'Dark mode'} className={styles.preview} data-preview={mode}>
      <h3>{mode === 'light' ? 'Light' : 'Dark'}</h3>
      <Card padding="md"><div className={styles.sample}>
        <div className={styles.line}><strong>Bike repair 1043</strong><Badge tone="info">Waiting for parts</Badge></div>
        <p>New brake pads for Mila. <Link href="#colors-preview">See the order</Link></p>
        <TextField label="Note" defaultValue="Call before noon" />
        <Switch defaultSelected>Send a text when it is ready</Switch>
        <div className={styles.actions}><Button size="sm">Finish repair</Button><Button size="sm" variant="secondary">Add a part</Button><Button size="sm" variant="ghost">Cancel</Button></div>
      </div></Card>
      <div className={styles.badges}><Badge tone="success">Paid</Badge><Badge tone="warning">Due today</Badge><Badge tone="danger">Overdue</Badge><Badge tone="info">New</Badge><Badge tone="primary">Priority</Badge><Badge>Draft</Badge></div>
      <ChatThread aria-label="Messages" messageIds={[`in-${mode}`, `out-${mode}`]} className={styles.chat}>
        <ChatBubble messageId={`in-${mode}`} sender="Mila" direction="in" time="9:41" text="Is my bike ready?" />
        <ChatBubble messageId={`out-${mode}`} sender="You" direction="out" time="9:43" text="Yes, come by any time today." status="read" />
      </ChatThread>
      <Callout tone="success" density="compact" title="Repair finished">Mila has the invoice.</Callout>
      <StackedBarChart title="Repairs and sales per week" data={WEEKS} series={[{id: 'repairs', label: 'Repairs'}, {id: 'sales', label: 'Sales'}]} />
    </section>
  </KitThemeScope>;
}
