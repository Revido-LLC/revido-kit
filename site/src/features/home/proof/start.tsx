'use client';

import {useState, type ReactNode} from 'react';
import {Button, Card, EmptyState, Icon, ListRow, ListView, SegmentedControl, Select, SelectItem} from '@revido/kit';
import {ArrowRight} from 'lucide-react';
import {MANAGERS, SET_UP} from '../../docs/commands';
import {useManager} from '../../docs/choices';
import {kitStarterUrl} from '../agent-start';
import {FIRST_PROMPT} from './agent-sample';
import {CommandBlock} from './command-block';
import {CopyPrompt} from './copy-prompt';
import styles from './start.module.css';

const MANAGER_OPTIONS = MANAGERS.map(manager => ({value: manager, label: manager}));
const STARTER = [`git clone ${kitStarterUrl}.git`, 'cd revido-kit-starter-public', 'pnpm install --frozen-lockfile', 'pnpm dev'];

/** The end of the home page: three ways in, each with the thing you need in your hands. */
export function Start() {
  return <section className={styles.section} aria-labelledby="start-title">
    <h2 id="start-title">Start with what you have.</h2>
    <div className={styles.ways}>
      <Way color="coral" title="A React app" text="One command installs the Kit and sets up your app. It shows every change and asks before it writes." link={<Button size="lg" variant="outline" href="/docs">Read the quickstart <Icon as={ArrowRight} size="sm" className="rtl:-scale-x-100" /></Button>}>
        <Install />
      </Way>
      <Way color="mint" title="No app yet" text="Start from a working Next.js app with a table, an edit drawer and a theme file." link={<Button size="lg" variant="outline" href={kitStarterUrl}>See the starter</Button>}>
        <CommandBlock label="Copy the starter commands" commands={STARTER} />
        <Projects />
      </Way>
      <Way color="cobalt" title="A coding agent" text="Paste this in Claude Code, Codex or Cursor. It sets up the Kit, builds a page and checks it." link={<Button size="lg" variant="outline" href="/docs#coding-agents">Read the agent guide <Icon as={ArrowRight} size="sm" className="rtl:-scale-x-100" /></Button>}>
        <CopyPrompt text={FIRST_PROMPT} />
        <div className={styles.adds}>
          <h4>What it asks for</h4>
          <ul>
            <li>The setup, if the Kit is not there yet</li>
            <li>A look at the docs of each component</li>
            <li>An invoices page with sample data</li>
            <li>A check of the code, with every mistake fixed</li>
            <li>A try on a phone and a desktop, in light and dark, with only the keyboard</li>
          </ul>
          <p>Change the page to the one you need.</p>
        </div>
      </Way>
    </div>
  </section>;
}

function Way({color, title, text, link, children}: {color: 'coral' | 'mint' | 'cobalt'; title: string; text: string; link: ReactNode; children: ReactNode}) {
  return <div className={styles.way} data-poster={color}>
    <div className={styles.words}><h3>{title}</h3><p>{text}</p></div>
    <Card padding="none" className={styles.card}><div className={styles.inside}>{children}</div></Card>
    <div>{link}</div>
  </div>;
}

/** The command in the words of the package manager somebody uses, and what it adds. */
function Install() {
  const [manager, setManager] = useManager();
  return <>
    <CommandBlock label="Copy the setup command" commands={[SET_UP[manager]]} />
    <SegmentedControl size="sm" aria-label="Package manager" value={manager} onChange={setManager} options={MANAGER_OPTIONS} />
    <div className={styles.adds}>
      <h4>What you get</h4>
      <ul>
        <li>The package, in the exact version</li>
        <li>The styles, in your global stylesheet</li>
        <li>The provider, around your app</li>
        <li>Lint rules that keep screens consistent</li>
        <li>A script that checks your screens</li>
      </ul>
      <p>Needs React 19 and Tailwind CSS v4.</p>
    </div>
  </>;
}

const STATES = [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done']] as const;
/** A few rows to try, of the kind the starter begins with. */
function Projects() {
  const [states, setStates] = useState<Record<string, string>>({'Winter routes': 'doing', 'Offline maps': 'todo', 'Gear list': 'done', 'Trail photos': 'doing'});
  return <ListView aria-label="Projects" selectionMode="none" renderEmptyState={() => <EmptyState headingLevel={4} density="compact" icon="inbox" title="No projects yet" />}>
    {Object.entries(states).map(([name, state]) => <ListRow key={name} id={name} textValue={name} title={name} trailing={
      <Select size="compact" aria-label={`Status of ${name}`} selectedKey={state} onSelectionChange={next => setStates(all => ({...all, [name]: String(next)}))}>
        {STATES.map(([id, label]) => <SelectItem key={id} id={id}>{label}</SelectItem>)}
      </Select>} />)}
  </ListView>;
}
