import {Icon, Link} from '@revido/kit';
import {ArrowRight} from 'lucide-react';
import {SET_UP} from '../../docs/commands';
import {kitStarterUrl} from '../agent-start';
import {FIRST_PROMPT} from './agent-sample';
import {CommandBlock} from './command-block';
import {CopyPrompt} from './copy-prompt';
import styles from './start.module.css';

/** The end of the home page. */
export function Start() {
  return <section className={styles.section} aria-labelledby="start-title">
    <h2 id="start-title">Start with what you have.</h2>
    <div className={styles.ways}>
      <div className={styles.app}>
        <div className={styles.words}>
          <h3>A React app</h3>
          <p>This command installs the Kit and adds the styles, the lint rules, the provider and a check script. It shows every change and asks before it writes.</p>
          <p className={styles.small}>Needs React 19 and Tailwind CSS v4.</p>
          <Link href="/docs">Read the quickstart <Icon as={ArrowRight} size="sm" className="rtl:-scale-x-100" /></Link>
        </div>
        <CommandBlock size="lg" label="Copy the setup command" commands={[SET_UP.npm]} />
      </div>
      <div className={styles.pair}>
        <div className={styles.way}>
          <h3>Nothing yet</h3>
          <p>The public starter is a working Next.js app with a table, an edit drawer and a theme file.</p>
          <CommandBlock label="Copy the starter commands" commands={[`git clone ${kitStarterUrl}.git`, 'cd revido-kit-starter-public', 'pnpm install --frozen-lockfile', 'pnpm dev']} />
          <Link href={kitStarterUrl}>See the starter</Link>
        </div>
        <div className={styles.way}>
          <h3>A coding agent</h3>
          <p>Paste this prompt in Codex, Claude Code or Cursor. It sets up the Kit, builds a first page and checks it.</p>
          <div><CopyPrompt text={FIRST_PROMPT} variant="outline" /></div>
          <Link href="/docs#coding-agents">Read the agent guide <Icon as={ArrowRight} size="sm" className="rtl:-scale-x-100" /></Link>
        </div>
      </div>
    </div>
  </section>;
}
