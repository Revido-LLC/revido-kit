'use client';

import {useRef, useState, type CSSProperties, type KeyboardEvent} from 'react';
import {Icon, MessageCopyButton, Popover} from '@revido/kit';
import {Moon, Sun} from 'lucide-react';
import {hexToOklch, type Mode} from '@revido/kit/tokens';
import {shortUse, type Scale, type Shade, type Use} from './scales';
import styles from './scale-strip.module.css';

/** What a screen reader hears for a shade. */
const nameOf = ({name, hex, yours}: Shade, chosen: boolean) => `${name}, ${hex}${yours && chosen ? ', your color' : ''}`;

/**
 * Every shade of one color. Arrow keys walk through them; a press says what a shade is for and copies it.
 * `compact` is for a narrow panel: the colors alone, without their numbers. `large` also says what each shade is for.
 */
export function ScaleStrip({scale, compact = false, large = false}: {scale: Scale; compact?: boolean; large?: boolean}) {
  const strip = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const own = scale.shades.findIndex(shade => shade.yours);
  const [current, setCurrent] = useState(Math.max(own, 0));
  const shade = scale.shades.find(({name}) => name === open);

  const show = (name: string, element: HTMLElement) => {
    anchor.current = element;
    setOpen(now => now === name ? null : name);
  };
  const walk = (event: KeyboardEvent<HTMLElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      show(scale.shades[index]!.name, event.currentTarget);
      return;
    }
    const row = getComputedStyle(strip.current!).gridTemplateColumns.split(' ').length;
    const last = scale.shades.length - 1;
    // The row starts at the right on a right-to-left page, so the arrows turn around with it.
    const forward = getComputedStyle(strip.current!).direction === 'rtl' ? -1 : 1;
    const next = {ArrowRight: index + forward, ArrowLeft: index - forward, ArrowDown: index + row, ArrowUp: index - row, Home: 0, End: last}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    if (next >= 0 && next <= last) strip.current!.querySelectorAll<HTMLElement>('[data-shade]')[next]!.focus();
  };

  return <>
    <div ref={strip} role="toolbar" aria-label={`${scale.label} shades`} className={compact ? styles.compact : large ? styles.large : styles.strip} data-rows={scale.shades.length > 12 ? 'two' : undefined}>
      {scale.shades.map((each, index) => <div key={each.name} role="button" tabIndex={index === current ? 0 : -1} aria-label={nameOf(each, scale.chosen)} aria-haspopup="dialog" aria-expanded={each.name === open}
        data-shade={each.name} data-ink={hexToOklch(each.hex).l > 0.57 ? 'dark' : 'light'} data-yours={each.yours || undefined} className={styles.shade} style={{'--shade': each.hex} as CSSProperties}
        onClick={event => show(each.name, event.currentTarget)} onFocus={() => setCurrent(index)} onKeyDown={event => walk(event, index)}>
        {!compact && <><span className={styles.step}>{each.step}</span><span className={styles.hex}>{each.yours && scale.chosen ? 'Yours' : <bdi>{each.hex}</bdi>}</span></>}
        {large && <ShadeUse shade={each} />}
      </div>)}
    </div>
    {shade && <Popover isOpen isNonModal triggerRef={anchor} size="sm" placement="bottom" aria-label={shade.name}
      onOpenChange={isOpen => { if (!isOpen) setOpen(null); }} shouldCloseOnInteractOutside={element => !strip.current?.contains(element)}>
      <ShadeDetails key={shade.name} shade={shade} chosen={scale.chosen} />
    </Popover>}
  </>;
}

/** Mostly for people who look at it: the details, one press away, say all of it in full. */
function ShadeUse({shade}: {shade: Shade}) {
  const light = shortUse(shade, 'light');
  const dark = shortUse(shade, 'dark');
  return <span aria-hidden className={styles.use}>
    {light && <span>{light !== dark && <Icon as={Sun} size="xs" tone="inherit" />}{light}</span>}
    {dark && light !== dark && <span><Icon as={Moon} size="xs" tone="inherit" />{dark}</span>}
  </span>;
}

/** What is used in both modes is said once. */
function groups(uses: Record<Mode, readonly Use[]>): {title: string; uses: readonly Use[]}[] {
  const has = (mode: Mode, {role}: Use) => uses[mode].some(use => use.role === role);
  return [
    {title: 'Light and dark mode', uses: uses.light.filter(use => has('dark', use))},
    {title: 'Light mode', uses: uses.light.filter(use => !has('dark', use))},
    {title: 'Dark mode', uses: uses.dark.filter(use => !has('light', use))},
  ].filter(group => group.uses.length > 0);
}

function ShadeDetails({shade, chosen}: {shade: Shade; chosen: boolean}) {
  const used = groups(shade.uses);
  return <div className={styles.details}>
    <header className={styles.head}>
      <span className={styles.sample} style={{'--shade': shade.hex} as CSSProperties} />
      <div><h3>{shade.name}</h3><p>{shade.yours ? chosen ? 'Your color, exactly as you chose it' : 'The main color, until you choose yours' : chosen ? 'Made from your color' : 'Made from the main color'}</p></div>
    </header>
    {used.length === 0 && <p className={styles.none}>No part of the Kit needs this one. Use it for charts and illustrations.</p>}
    {used.map(({title, uses}) => <section key={title} aria-label={title}>
      <h4>{title}</h4>
      <ul>{uses.map(({what, role}) => <li key={role}><span>{what}</span><code>{role}</code></li>)}</ul>
    </section>)}
    <dl className={styles.copies}>
      {[['Hex', shade.hex], ['Class', `bg-${shade.name}`], ['Variable', `--${shade.name}`]].map(([label, text]) => <div key={label}>
        <dt>{label}</dt><dd><code>{text}</code><MessageCopyButton text={text!} label={`Copy ${text}`} /></dd>
      </div>)}
    </dl>
  </div>;
}
