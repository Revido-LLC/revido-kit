'use client';

import {useRef, useState, type ReactNode} from 'react';
import {Button, Icon, Link, MessageCopyButton, Tab, TabList, TabPanel, Tabs} from '@revido/kit';
import {ArrowRight, RotateCcw} from 'lucide-react';
import {InWords, inWords} from '../../in-words';
import {InstallCommand} from '../install-command';
import {CodeView, ToolText, type CodeMark} from './code-view';
import {CopyPrompt} from './copy-prompt';
import {DRAFT, FILE, FINDINGS, FIRST_PROMPT, PLACES, REPAIRED, REPAIRS, SCORES, UPGRADE_OUTPUT} from './agent-sample';
import {Invoices} from './sample/invoices';
import type {Invoice} from './sample/invoice';
import styles from './agent-proof.module.css';

const STEPS = [{id: 'ask', label: 'Ask'}, {id: 'check', label: 'Check'}, {id: 'repair', label: 'Repair'}, {id: 'use', label: 'Use'}] as const;
type StepId = typeof STEPS[number]['id'];
/** The screen starts here; above it are only the imports and the search. */
const FROM = 11;
const INVOICES: Invoice[] = [
  {id: 'INV-2041', customer: 'Kestrel Coffee', due: '2027-01-26', status: 'open', amount: 18_900},
  {id: 'INV-2040', customer: 'Port & Pine Hotel', due: '2026-12-23', status: 'late', amount: 7_320.5},
  {id: 'INV-2039', customer: 'Nine Oaks Steel', due: '2027-01-20', status: 'open', amount: 26_480},
  {id: 'INV-2038', customer: 'Fern Hill Energy', due: '2027-01-17', status: 'paid', amount: 4_215},
  {id: 'INV-2037', customer: 'Fjord Bikes', due: '2027-01-13', status: 'paid', amount: 12_640},
  {id: 'INV-2036', customer: 'Marlow Print', due: '2026-12-16', status: 'late', amount: 960},
];

const WRONG: CodeMark[] = [...new Set(FINDINGS.map(({line}) => line))].map(line => ({
  line, look: 'wrong', label: 'Mistake',
  note: FINDINGS.filter(each => each.line === line).map(({rule, message}) => <p key={rule}><ToolText>{message}</ToolText></p>),
}));
const FIXED: CodeMark[] = REPAIRS.map(({line, by}) => ({line, look: by, label: by === 'upgrade' ? 'Repaired by the command' : 'Repaired by the agent'}));

export function AgentProof() {
  const [step, setStep] = useState<StepId>('ask');
  const stage = useRef<HTMLDivElement>(null);
  /** On a phone the button stands below the code: show the start of the new step. */
  function go(to: StepId) {
    setStep(to);
    requestAnimationFrame(() => {if (stage.current && stage.current.getBoundingClientRect().top < 0) stage.current.scrollIntoView({block: 'start'});});
  }
  const next = STEPS[STEPS.findIndex(({id}) => id === step) + 1];
  const onward = next
    ? <Button variant="outline" onPress={() => go(next.id)}>{`Next: ${next.label.toLowerCase()}`}<Icon as={ArrowRight} tone="inherit" className="rtl:-scale-x-100" /></Button>
    : <Button variant="outline" onPress={() => go('ask')}><Icon as={RotateCcw} tone="inherit" />Start again</Button>;

  return <section className={styles.section} aria-labelledby="agent-title">
    <div className={styles.intro}>
      <h2 id="agent-title">Your agent hears what is wrong, and how to fix it.</h2>
      <div className={styles.pitch}>
        <p>Codex, Claude Code and Cursor can read the Kit, check their own work and repair it. Follow one file from the request to the screen.</p>
        <CopyPrompt text={FIRST_PROMPT} />
      </div>
    </div>
    <Tabs selectedKey={step} onSelectionChange={key => setStep(key as StepId)}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.tabs}><TabList aria-label="From request to screen">{STEPS.map(({id, label}) => <Tab key={id} id={id}>{label}</Tab>)}</TabList></div>
        <div className={styles.panels}>
        <TabPanel id="ask"><Step title="You say what you need."
          side={<ul className={styles.sources}>
            <li><Link href="/llms.txt">llms.txt</Link><span>The rules, and every component in one list</span></li>
            <li><Link href="/components/data-table.md">data-table.md</Link><span>Each component page as Markdown, with examples</span></li>
            <li><code>npx @revido/kit docs DataTable</code><span>The same page for the version you have installed</span></li>
            <li><code>@revido/kit/skill</code><span>A skill for coding agents, inside the package</span></li>
          </ul>}
          text="This is a good first request. Everything the agent has to know about the Kit is there to read:">
          <blockquote className={styles.prompt}>
            <div className={styles.promptText}>{FIRST_PROMPT.split('\n\n').map(part => <p key={part}>{part}</p>)}</div>
            <MessageCopyButton text={FIRST_PROMPT} label="Copy the request" />
          </blockquote>
        </Step></TabPanel>
        <TabPanel id="check"><Step title="The Kit reads the code." score={SCORES.draft} side={<InstallCommand commands={['npx @revido/kit check']} />}
          text={`This code runs, and it looks fine. But the check finds ${inWords(FINDINGS.length)} mistakes, and every message names the fix. Your agent sees the same in its lint output.`}>
          <CodeView code={DRAFT} file={FILE} from={FROM} marks={WRONG} />
        </Step></TabPanel>
        <TabPanel id="repair"><Step title={`One command repairs ${inWords(PLACES.upgrade)} of them.`} score={SCORES.repaired} before={SCORES.draft}
          side={<><InstallCommand commands={['npx @revido/kit upgrade']} /><div className={styles.output}>{UPGRADE_OUTPUT.map(line => <p key={line}>{line}</p>)}</div></>}
          text={`That brings the score to ${SCORES.upgraded}. ${InWords(PLACES.agent)} more need words, so the agent writes them: a name for the search, and what to say when nothing is found.`}>
          <CodeView code={REPAIRED} file={FILE} from={FROM} marks={FIXED} />
          <p className={styles.legend}><span data-by="upgrade">Repaired by the command</span><span data-by="agent">Written by the agent</span></p>
        </Step></TabPanel>
        <TabPanel id="use"><Step title="And it works." score={SCORES.repaired} text="This is that file, running. Search for a customer who is not there, sort a column, or download the list.">
          <div className={styles.screen}><Invoices invoices={INVOICES} /></div>
        </Step></TabPanel>
        </div>
        <div className={styles.onward}>{onward}</div>
      </div>
    </Tabs>
  </section>;
}

function Step({title, text, score, before, side, children}: {title: string; text: string; score?: number; before?: number; side?: ReactNode; children: ReactNode}) {
  return <div className={styles.step}>
    <div className={styles.side}>
      <h3>{title}</h3>
      <p>{text}</p>
      {score === undefined ? null : <p className={styles.score}><span>{before ? <><del>{before}</del> </> : null}{score}</span>{before ? null : ' of 100'}</p>}
      {side}
    </div>
    <div className={styles.main}>{children}</div>
  </div>;
}
