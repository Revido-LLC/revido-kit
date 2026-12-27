'use client';

import {useDeferredValue, useEffect, useMemo, useState, type CSSProperties, type ReactNode} from 'react';
import {Button, Icon, Link, MessageCopyButton} from '@revido/kit';
import type {Mode} from '@revido/kit/tokens';
import {ArrowRight, Check} from 'lucide-react';
import {CodeBlock} from '../catalog/code-block';
import {colorOf} from '../playground/choices';
import {CopyButton} from '../playground/copy-button';
import {agentText, importText, scriptText} from '../playground/export-theme';
import {parsePlayground, themeFromLook, type Look} from '../playground/model';
import {ProblemNote} from '../playground/panels';
import {useProblems} from '../playground/use-problems';
import {ValueControl} from '../playground/value-controls';
import {bothModes, ColorPreview, ColorSample} from './color-preview';
import {ScaleStrip} from './scale-strip';
import {lookSearch, scalesOf, shadeOf, whatIs, type Scale} from './scales';
import styles from './colors.module.css';

const FOR: Record<string, string> = {
  'colors.brand': 'Buttons, links, focus, selection and charts.',
  'colors.gray': 'Pages, cards, text and lines. Only its tint counts.',
  'colors.success': 'Paid, done, on track.',
  'colors.warning': 'Due soon, needs a look.',
  'colors.error': 'Failed, overdue, delete.',
  'colors.info': 'New, for your information.',
};
/** The roles an app uses most, in the order a screen is built. */
const ROLES = [['background', 'bg'], ['background-raised', 'bg'], ['foreground', 'text'], ['foreground-secondary', 'text'], ['foreground-tertiary', 'text'], ['primary', 'bg'], ['primary-text', 'text'], ['ring', 'ring'], ['secondary', 'bg'], ['destructive', 'text'], ['success', 'text'], ['warning', 'text'], ['info', 'text']] as const;

/** Choose a few colors and see everything the Kit makes from them. The address holds them, as in the theme editor. */
export function ColorsPage() {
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
  const later = useDeferredValue(modes);
  const problems = useProblems(look);
  const shades = scales.reduce((sum, scale) => sum + scale.shades.length, 0);
  // The code always names the brand, also when it is still the Kit's: that is the line to change.
  const written = {...look, 'colors.brand': colorOf(look, 'colors.brand')};

  return <main id="main-content" tabIndex={-1} className={styles.page} data-ready={opened}>
    <header className={styles.hero}><div className={styles.inner}>
      <h1>Choose a few colors. Get everything.</h1>
      <p>Your brand color is enough to start. From up to six colors the Kit makes {shades} shades, and from those every hover, border, tint and text color, in light and dark.</p>
    </div></header>

    <div className={`${styles.inner} ${styles.body}`}>
      <Part id="your-colors" title="Your colors" text="Change one and everything on this page follows. Press a shade to see where it is used, or to copy it.">
        <div className={styles.scales}>{scales.map(scale => <Row key={scale.path} scale={scale} sample={scale.path === 'colors.brand' && <ColorSample modes={modes} />}>
          <ValueControl path={scale.path} scope="both" look={look} onChange={setLook}
            note={<>
              <p className={styles.note}>{FOR[scale.path]}</p>
              {problems?.filter(({path}) => path === scale.path).map(problem => <ProblemNote key={problem.path} problem={problem} look={look} onChange={setLook} />)}
            </>} />
        </Row>)}</div>
        <p role="status" className={styles.status}>{problems?.length === 0 && <><Icon as={Check} size="sm" tone="success" />Text and controls are readable in light and dark.</>}</p>
      </Part>

      <Part id="colors-preview" title="Light and dark, from the same colors" text="Ordinary Kit components. None of them has a color of its own.">
        <ColorPreview modes={later} />
      </Part>

      <Part id="roles" title="You write the role, not the shade" text={<>In your app you write <code>bg-primary</code> or <code>text-foreground-secondary</code>. The Kit picks the shade that reads well in each mode. Lines, hovers and soft tints are the same colors, made see-through.</>}>
        <div role="table" aria-label="Roles and their shades" className={styles.roles}>
          <div role="row" className={styles.rolesHead}><span role="columnheader">For</span><span role="columnheader">You write</span><span role="columnheader">Light</span><span role="columnheader">Dark</span></div>
          {ROLES.map(([role, kind]) => <div role="row" key={role}>
            <span role="cell">{whatIs(role)}</span><span role="cell"><code>{`${kind}-${role}`}</code></span>
            {(['light', 'dark'] as const).map(mode => <span role="cell" key={mode}><RoleShade scales={scales} role={role} mode={mode} /></span>)}
          </div>)}
        </div>
      </Part>

      <Part id="use-them" title="Use them in your app" text={<>Run this script once, and again when a color changes. Then import its stylesheet after the Kit&apos;s own. New to the Kit? Start with the <Link href="/docs">quickstart</Link>. A coding agent can do all of it for you.</>}>
        <div className={styles.codes}>
          <Code label="Theme script" text={scriptText(written)} />
          <Code label="Global stylesheet" text={importText()} />
        </div>
        <div className={styles.next}>
          <CopyButton variant="primary" label="Copy for your agent" done="Copied for your agent" text={() => agentText(written, '', `https://kit.revido.co/playground${search}`)} />
          <Button variant="outline" href={`/playground${search}`}>Open in the theme editor <Icon as={ArrowRight} size="sm" /></Button>
        </div>
      </Part>
    </div>
  </main>;
}

function Part({id, title, text, children}: {id: string; title: string; text: ReactNode; children: ReactNode}) {
  return <section aria-labelledby={id} className={styles.part}>
    <header><h2 id={id}>{title}</h2><p>{text}</p></header>
    {children}
  </section>;
}

function Row({scale, sample, children}: {scale: Scale; sample: ReactNode; children: ReactNode}) {
  return <div className={styles.row}><div className={styles.choice}>{children}</div><div className={styles.made}><ScaleStrip scale={scale} />{sample}</div></div>;
}

function Code({label, text}: {label: string; text: string}) {
  return <div className={styles.code}><CodeBlock label={label}>{text}</CodeBlock><div className={styles.copy}><MessageCopyButton text={text} label={`Copy: ${label.toLowerCase()}`} /></div></div>;
}

function RoleShade({scales, role, mode}: {scales: readonly Scale[]; role: string; mode: Mode}) {
  const shade = shadeOf(scales, role, mode);
  return shade && <span className={styles.roleShade}><span aria-hidden style={{'--shade': shade.hex} as CSSProperties} />{shade.name}</span>;
}
