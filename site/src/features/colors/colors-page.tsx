'use client';

import {useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {
  Badge, Button, Callout, Card, Checkbox, ColorPicker, Icon, Link, ListRow, ListView, MessageCopyButton, PersonName, RadioCard, RadioCardGroup, StackedBarChart, Switch,
} from '@revido/kit';
import {CONTRAST_PAIRS, contrastReport, type ContrastResult, type Mode} from '@revido/kit/tokens';
import {ArrowRight, Check, TriangleAlert} from 'lucide-react';
import {CodeBlock} from '../catalog/code-block';
import {colorOf, GRAYS, withColor} from '../playground/choices';
import {CopyButton} from '../playground/copy-button';
import {agentText, importText, scriptText} from '../playground/export-theme';
import {CATEGORIES, parsePlayground, themeFromLook, type Look} from '../playground/model';
import {ProblemNote} from '../playground/panels';
import {useProblems} from '../playground/use-problems';
import {ValueControl} from '../playground/value-controls';
import {InWords, inWords} from '../in-words';
import {useStudio} from '../studio/provider';
import {BrandControl, BrandDots} from './brand-control';
import {AppPreview, bothModes, ModePreview} from './color-preview';
import {ScaleStrip} from './scale-strip';
import {grayLike, lookSearch, scalesOf, shadeOf, whatIs, type Scale} from './scales';
import styles from './colors.module.css';

/** The roles an app uses most, in the order a screen is built, and what each is measured against. */
const ROLES = [
  ['foreground', 'text', 'background'], ['foreground-secondary', 'text', 'background'], ['foreground-tertiary', 'text', 'background'],
  ['primary', 'bg', 'primary-foreground'], ['primary-text', 'text', 'background'], ['ring', 'ring', 'background'],
  ['destructive', 'text', 'destructive-subtle'], ['success', 'text', 'success-subtle'], ['warning', 'text', 'warning-subtle'], ['info', 'text', 'info-subtle'],
  ['background', 'bg'], ['background-raised', 'bg'], ['secondary', 'bg'],
] as const;
const minimumOf = (role: string) => CONTRAST_PAIRS.find(pair => pair.foreground === role && pair.background === 'background')!.minimum;
const STATUS = {
  'colors.success': {tone: 'success', use: 'Paid, done, on track.', badge: 'Paid', title: 'Invoice paid', text: 'Kestrel Coffee paid today.'},
  'colors.warning': {tone: 'warning', use: 'Due soon, needs a look.', badge: 'Due today', title: 'Due today', text: 'Port & Pine Hotel has until tonight.'},
  'colors.error': {tone: 'danger', use: 'Failed, overdue, delete.', badge: 'Overdue', title: 'Payment failed', text: 'The bank refused it. Try another card.'},
  'colors.info': {tone: 'info', use: 'New, for your information.', badge: 'New', title: 'New bank account', text: 'Savings is connected.'},
} as const;
const GROUPS = [['Map', 'Offline maps for a whole region'], ['Routes', 'Share a route with a link'], ['Packing', 'A gear list for winter'], ['Journal', 'Photo upload from the trail'], ['Account', 'Sign in with a passkey'], ['Weather', 'Warn for storms'], ['Shop', 'Pay by card'], ['Friends', 'See who is on the trail']] as const;
const PEOPLE = [['Daan Visser', 'Design'], ['Nora Lind', 'Product'], ['Ben Achterberg', 'Engineering'], ['Anna Keller', 'Support'], ['Ines Carvalho', 'Research'], ['Hana Mori', 'Engineering'], ['Sofie Claes', 'Marketing'], ['Emil Novak', 'Finance']] as const;
const WEEKS = [['W1', 12, 5, 4], ['W2', 15, 6, 5], ['W3', 14, 8, 5], ['W4', 18, 8, 6]].map(([label, app, web, shop]) => ({label: String(label), values: {app: Number(app), web: Number(web), shop: Number(shop)}}));

/** Choose a brand color and see everything the Kit makes from it. The address holds it, as in the theme editor. */
export function ColorsPage() {
  const {theme: siteMode} = useStudio();
  const [look, setLook] = useState<Look>({});
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const read = () => {
      setLook(parsePlayground(window.location.search, new Set()).state.look);
      setOpened(true);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);
  const search = lookSearch(look);
  useEffect(() => {
    if (!opened || search === window.location.search) return;
    // Safari refuses more than 100 of these in 30 seconds, and a drag through a color picker makes far more changes.
    const timer = setTimeout(() => {
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${search}`);
      } catch {
        /* The page still works; only the address lags behind. */
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [search, opened]);

  const theme = useMemo(() => themeFromLook(look), [look]);
  const scales = useMemo(() => scalesOf(theme), [theme]);
  const modes = useMemo(() => bothModes(theme), [theme]);
  // While somebody drags through a color picker, the big examples below wait until the color itself is drawn.
  const later = useDeferredValue(theme);
  const laterModes = useDeferredValue(modes);
  const measured = useMemo(() => contrastReport(later), [later]);
  const problems = useProblems(look);
  const page = useRef<HTMLElement>(null);
  const control = useRef<HTMLDivElement>(null);
  const away = useAway(control);

  const [brandScale, grayScale, ...statuses] = scales as [Scale, Scale, ...Scale[]];
  const brand = colorOf(look, 'colors.brand');
  const gray = colorOf(look, 'colors.gray');
  const own = grayLike(brand);
  const shades = scales.reduce((sum, scale) => sum + scale.shades.length, 0);
  const onButton = measured.find(each => each.mode === 'light' && each.foreground === 'primary-foreground' && each.background === 'primary');
  // The code always names the brand, also when it is still the Kit's: that is the line to change.
  const written = {...look, 'colors.brand': brand};
  const notes = (path: string) => problems?.filter(problem => problem.path === path).map(problem => <ProblemNote key={problem.path} problem={problem} look={look} onChange={setLook} />);
  // The page itself wears the colors. Until somebody chooses one it keeps the site's own.
  const worn = useMemo(() => Object.keys(look).length > 0 ? modes[siteMode].variables : undefined, [look, modes, siteMode]);
  // Its grays reach the header and the footer too, so the page stays one surface. The logo keeps its own blue.
  useLayoutEffect(() => {
    const site = page.current!.closest<HTMLElement>('.site');
    if (!worn || !site) return;
    const names = Object.keys(worn).filter(name => /^--(gray|background|foreground|border)-?(?!brand)/.test(name));
    for (const name of names) site.style.setProperty(name, worn[name as '--background']!);
    return () => { for (const name of names) site.style.removeProperty(name); };
  }, [worn]);

  return <main ref={page} id="main-content" tabIndex={-1} className={styles.page} data-ready={opened} style={worn as CSSProperties | undefined}>
    <section className={styles.hero} aria-labelledby="colors-title">
      <header className={styles.intro}>
        <h1 id="colors-title">Pick one color.<br />Get all the others.</h1>
        <p>From your brand color the Kit makes every shade, hover, border, tint and text, for light and dark. Change it and watch this page follow.</p>
      </header>
      <div className={styles.poster} style={{'--brand': brand, '--on-brand': modes.light.variables['--primary-foreground']} as CSSProperties}>
        <div className={styles.demo}>
          <div ref={control} id="your-colors" className={styles.pick}>
            <p className={styles.big} aria-hidden>{brand}</p>
            <BrandControl look={look} onChange={setLook} note={<div role="status" className={styles.verdict}>
              {problems === null ? <span>Checking contrast</span>
                : problems.length === 0 ? <><Icon as={Check} size="sm" tone="success" /><span>Text and controls are readable in light and dark.</span></>
                  : notes('colors.brand')!.length > 0 ? notes('colors.brand') : <><Icon as={TriangleAlert} size="sm" tone="warning" /><span>Another color below needs a look.</span></>}
            </div>} />
          </div>
          <div id="colors-preview" className={styles.screen}><AppPreview theme={laterModes[siteMode]} /></div>
        </div>
        <ScaleStrip scale={brandScale} large />
      </div>
      <p className={styles.hint}>Press a shade to see where it is used, or to copy it.</p>
    </section>

    <Part id="jobs" title="One color does six jobs" text="You never choose a hover or a border by hand. The Kit takes them from your color and keeps them readable.">
      <div className={styles.jobs}>
        <Job title="Fill" code="bg-primary" text={onButton && `The label on it has a contrast of ${onButton.ratio.toFixed(1)}. It needs ${onButton.minimum}.`}><div className={styles.filled}><Button size="lg">Publish release</Button><Switch defaultSelected>Tell the testers</Switch><Checkbox defaultSelected>Notes are ready</Checkbox></div></Job>
        <Job title="Hover" code="bg-primary-hover" text="A little darker or lighter, so the label keeps its contrast."><span className={styles.pair}><Swatch color="var(--primary)" label="Normal" /><Swatch color="var(--primary-hover)" label="Hover" /></span></Job>
        <Job title="Tint" code="bg-primary-subtle" text="Soft fills for badges, selected rows and highlights."><Rows label="Tasks, one chosen" chosen="link">{[['map', 'Offline maps', 'Done', 'neutral'], ['link', 'Share a route', 'In review', 'primary'], ['search', 'Faster search', 'New', 'primary']].map(([id, title, state, tone]) => <ListRow key={id} id={id} textValue={title} title={title} trailing={<Badge tone={tone as 'primary'}>{state}</Badge>} />)}</Rows></Job>
        <Job title="Border and focus" code="ring-ring" text="The line of a chosen card, and the ring for people who use a keyboard."><RadioCardGroup className={styles.wide} aria-label="Delivery" defaultValue="morning"><RadioCard value="morning" title="Morning" description="09:00 to 12:00" /><RadioCard value="evening" title="Evening" description="18:00 to 21:00" /></RadioCardGroup></Job>
        <Job title="Text and links" code="text-primary-text" text="A darker shade on a light page, a lighter one on a dark page."><p className={styles.sentence}>Your flowers arrive tomorrow. <Link href="#jobs">Follow the driver</Link></p></Job>
        <Job title="Charts" code="bg-chart-1" text="Five shades of your color, in an order that keeps them apart."><StackedBarChart title="Sales" data={WEEKS} series={[{id: 'app', label: 'App'}, {id: 'web', label: 'Web'}, {id: 'shop', label: 'Shop'}]} /></Job>
      </div>
    </Part>

    <Part id="grays" title="Grays that go with it" text="Pages, cards, text and lines are gray. A little of your color in them makes the whole app look like one thing.">
      <div className={styles.grayChoices}>
        <div role="group" aria-label="Tint of the grays" className={styles.tints}>
          <Button size="lg" variant={gray === own ? 'secondary' : 'outline'} aria-pressed={gray === own} onPress={() => setLook(withColor(look, 'colors.gray', own))}><Dot color={brand} />Like your color</Button>
          {GRAYS.map(({id, label, color}) => <Button key={id} size="lg" variant={gray === color ? 'secondary' : 'outline'} aria-pressed={gray === color} onPress={() => setLook(withColor(look, 'colors.gray', color))}><Dot color={color} />{label}</Button>)}
          <ColorPicker size="lg" aria-label="Pick a tint for the grays" value={gray} onChange={hex => setLook(withColor(look, 'colors.gray', hex))} />
        </div>
        {notes('colors.gray')}
      </div>
      <ScaleStrip scale={grayScale} large />
    </Part>

    <Part id="status" title="Success, warning, error and info" text="Status colors work from the start. Change one if your brand has its own, and its tints and texts follow.">
      <div className={styles.statuses}>{statuses.map(scale => {
        const {tone, use, badge, title, text} = STATUS[scale.path as keyof typeof STATUS];
        return <div key={scale.path} className={styles.status}>
          <div className={styles.statusUse}><Callout tone={tone} title={title}>{text}</Callout><Badge tone={tone}>{badge}</Badge></div>
          <ScaleStrip scale={scale} />
          <ValueControl path={scale.path} scope="both" look={look} onChange={setLook} note={<><p className={styles.small}>{use}</p>{notes(scale.path)}</>} />
        </div>;
      })}</div>
    </Part>

    <Part id="more" title="Colors for groups and people" text="Groups and people get their own colors, so nobody takes them for a button or a warning.">
      <div className={styles.halves}>
        <div className={styles.half}>
          <div className={styles.show}><Rows label="Tasks by project">{GROUPS.map(([project, task], index) => <ListRow key={project} id={project} textValue={task} title={task} trailing={<Badge tone={`category-${index + 1}` as 'category-1'}>{project}</Badge>} />)}</Rows></div>
          <h3>{InWords(GROUPS.length)} categories</h3>
          <p>For labels, projects and teams. They differ in lightness too, for people who do not see every color.</p>
          <ValueControl path={CATEGORIES} scope="both" look={look} onChange={setLook} note={notes(CATEGORIES)} />
        </div>
        <div className={styles.half}>
          <div className={styles.show}><Rows label="The team">{PEOPLE.map(([name, team]) => <ListRow key={name} id={name} textValue={name} title={<PersonName name={name} color="auto" />} trailing={<span className={styles.small}>{team}</span>} />)}</Rows></div>
          <h3>{InWords(PEOPLE.length)} colors for people</h3>
          <p>An avatar takes its color from the name, so a person looks the same on every screen. They stay as they are when your brand changes.</p>
          <p><code>{'<PersonName name="Nora Lind" color="auto" />'}</code></p>
        </div>
      </div>
    </Part>

    <Part id="light-and-dark" title="Light and dark, from the same colors" text="The same page twice. You choose your colors once, and the Kit picks the right shade for each mode.">
      <ModePreview modes={laterModes} />
    </Part>

    <Part id="roles" title="You say what a color is for" text={<>In your app you write <code>bg-primary</code> or <code>text-foreground-secondary</code>. The Kit picks a shade that reads well, and measures it. Text needs a contrast of {minimumOf('foreground')}, a focus ring {minimumOf('ring')}.</>}>
      <div role="table" aria-label="Roles, their shades and their contrast" className={styles.roles}>
        <div role="row" className={styles.rolesHead}><span role="columnheader">For</span><span role="columnheader">You write</span><span role="columnheader">Light</span><span role="columnheader">Dark</span></div>
        {ROLES.map(([role, kind, against]) => <div role="row" key={role}>
          <span role="cell">{whatIs(role)}</span><span role="cell"><code>{`${kind}-${role}`}</code></span>
          {(['light', 'dark'] as const).map(mode => <span role="cell" key={mode}><Measured scales={scales} measured={measured} theme={modes[mode].variables} role={role} against={against} mode={mode} /></span>)}
        </div>)}
      </div>
    </Part>

    <Part id="use-them" title="Take them to your app" text={<>Your colors are a few lines of code. All {shades} shades and every job come from them.</>}>
      <div className={styles.take}>
        <div className={styles.steps}>
          <h3>With a coding agent</h3>
          <p>Paste this in Claude Code, Cursor or any other agent, in the folder of your app.</p>
          <CopyButton size="lg" variant="primary" label="Copy for your agent" done="Copied for your agent" text={() => agentText(written, '', `https://kit.revido.co/playground${search}`)} />
          <h3>By hand</h3>
          <p>Run the script once, and again when a color changes. Then import its stylesheet after the Kit&apos;s own. New to the Kit? Start with the <Link href="/docs">quickstart</Link>.</p>
          <h3>Corners, font and depth too</h3>
          <p>The theme editor opens with these colors, on a whole app.</p>
          <Button size="lg" variant="outline" href={`/playground${search}`}>Open in the theme editor <Icon as={ArrowRight} size="sm" className="rtl:-scale-x-100" /></Button>
        </div>
        <div className={styles.codes}>
          <Code label="Theme script" text={scriptText(written)} />
          <Code label="Global stylesheet" text={importText()} />
        </div>
      </div>
    </Part>

    {away && <div role="group" aria-label="Your brand color, always at hand" className={styles.dock}><div className={styles.dockInside}>
      <ColorPicker size="lg" aria-label="Change your brand color" value={brand} onChange={hex => setLook(withColor(look, 'colors.brand', hex))} />
      <BrandDots look={look} onChange={setLook} label="Other brand colors" />
    </div></div>}
  </main>;
}

/** True once the control has scrolled away over the top. */
function useAway(target: React.RefObject<HTMLElement | null>): boolean {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAway(!entry!.isIntersecting && entry!.boundingClientRect.bottom < 100), {rootMargin: '-64px 0px 0px'});
    observer.observe(target.current!);
    return () => observer.disconnect();
  }, [target]);
  return away;
}

function Part({id, title, text, children}: {id: string; title: string; text: ReactNode; children: ReactNode}) {
  return <section aria-labelledby={id} className={styles.part}>
    <header><h2 id={id}>{title}</h2><p>{text}</p></header>
    {children}
  </section>;
}

function Job({title, code, text, children}: {title: string; code: string; text: ReactNode; children: ReactNode}) {
  return <div className={styles.job}>
    <div className={styles.show}>{children}</div>
    <div className={styles.jobHead}><h3>{title}</h3><code>{code}</code></div>
    <p>{text}</p>
  </div>;
}
const Rows = ({label, chosen, children}: {label: string; chosen?: string; children: ReactNode}) => <Card className={styles.wide}><ListView aria-label={label} density="compact" {...(chosen ? {selectionMode: 'single' as const, defaultSelectedKeys: [chosen]} : {selectionMode: 'none' as const})}>{children}</ListView></Card>;
const Swatch = ({color, label}: {color: string; label: string}) => <span className={styles.swatch} style={{'--swatch': color} as CSSProperties}>{label}</span>;
const Dot = ({color}: {color: string}) => <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden><circle cx="6" cy="6" r="6" fill={color} /></svg>;

function Code({label, text}: {label: string; text: string}) {
  return <div className={styles.code}><CodeBlock label={label}>{text}</CodeBlock><div className={styles.copy}><MessageCopyButton text={text} label={`Copy: ${label.toLowerCase()}`} /></div></div>;
}

/** A role on the color it stands on, with the shade it takes and the contrast between the two. */
function Measured({scales, measured, theme, role, against, mode}: {scales: readonly Scale[]; measured: readonly ContrastResult[]; theme: Readonly<Record<string, string>>; role: string; against?: string; mode: Mode}) {
  const shade = shadeOf(scales, role, mode);
  const fill = !against || role === 'primary';
  const result = against && measured.find(each => each.mode === mode && (fill ? each.foreground === against && each.background === role : each.foreground === role && each.background === against));
  const [ink, ground] = fill ? [against ? theme[`--${against}`] : undefined, theme[`--${role}`]] : [theme[`--${role}`], theme[`--${against}`]];
  return <span className={styles.measured}>
    <span aria-hidden className={styles.letters} style={{'--ink': ink, '--ground': ground, '--under': theme['--background']} as CSSProperties}>{role === 'ring' ? <span className={styles.ring} /> : against && 'Aa'}</span>
    <span>{shade?.name ?? 'In between'}</span>
    {result && <span className={styles.ratio}>{result.ratio.toFixed(1)}<Icon as={result.pass ? Check : TriangleAlert} size="sm" tone={result.pass ? 'success' : 'warning'} label={result.pass ? 'enough contrast' : 'not enough contrast'} /></span>}
  </span>;
}
