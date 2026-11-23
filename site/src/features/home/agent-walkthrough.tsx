'use client';

import {useEffect, useRef, useState} from 'react';
import {Badge, Button, Card, Icon, Link, MessageCopyButton, Tab, TabList, TabPanel, Tabs} from '@revido-llc/kit';
import {ArrowUpRight, ClipboardCheck, Code2, Pause, Play, Terminal} from 'lucide-react';
import {AssistantMark} from '../brand/assistant-mark';
import styles from './agent-walkthrough.module.css';

const starter = 'https://github.com/Revido-LLC/revido-kit-starter-public';
const setup = ['pnpm install --frozen-lockfile', 'pnpm dev'].join('\n');
const prompt = 'Build a projects table with search and an edit drawer. Use Revido Kit components and read the installed component docs and examples. Run pnpm check before you finish.';
const steps = ['Set up', 'Prompt', 'Verify'];
const sceneDuration = 4800;

export function AgentWalkthrough() {
  const section = useRef<HTMLElement>(null);
  const interacted = useRef(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = section.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      if (!interacted.current) setPlaying(true);
    }, {threshold: 0.35});
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (step === steps.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, sceneDuration);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  function stop() {
    interacted.current = true;
    setPlaying(false);
  }

  function togglePlayback() {
    interacted.current = true;
    if (!playing && step === steps.length - 1) setStep(0);
    setPlaying(!playing);
  }

  return <section ref={section} className={styles.section} id="coding-agent-walkthrough" aria-labelledby="coding-agent-title">
    <div className={styles.inner}>
      <div className={styles.intro}>
        <h2 id="coding-agent-title">Build with the agent you already use.</h2>
        <p>Open the starter in Codex, Claude Code, or Cursor. Give it a screen to build and Kit’s examples and project checks are already there.</p>
        <div className={styles.links}>
          <Button href={starter} shape="control">Get the starter <Icon as={ArrowUpRight} size="sm" /></Button>
          <Link href="/docs#coding-agents">Read the agent guide</Link>
        </div>
      </div>
      <div className={styles.demo}>
        <Tabs selectedKey={step} onSelectionChange={key => {stop();setStep(Number(key));}}>
          <div className={styles.demoToolbar}>
            <TabList aria-label="Coding agent walkthrough">
              {steps.map((label, index) => <Tab key={label} id={index}>{label}</Tab>)}
            </TabList>
            <Button variant="ghost" size="icon" shape="control" onPress={togglePlayback}
              aria-label={playing ? 'Pause walkthrough' : step === steps.length - 1 ? 'Replay walkthrough' : 'Play walkthrough'}>
              <Icon as={playing ? Pause : Play} size="sm" />
            </Button>
          </div>
          <div className={`site-grid ${styles.stage}`} onFocusCapture={stop} onPointerDownCapture={stop}>
            <TabPanel id={0} className={styles.panel}>
              <Card padding="none" className={styles.window}>
                <header className={styles.windowBar}>
                  <Icon as={Terminal} tone="primary" size="sm" /> Starter terminal
                </header>
                <div className={styles.windowBody}>
                  <h3>Open a working project.</h3>
                  <p>Clone the public starter. Run these commands from its folder and open it in your coding agent.</p>
                  <div className={styles.codeLine}>
                    <pre><code>{setup}</code></pre>
                    <MessageCopyButton text={setup} label="Copy setup commands" />
                  </div>
                </div>
              </Card>
            </TabPanel>
            <TabPanel id={1} className={styles.panel}>
              <Card padding="none" className={styles.window}>
                <header className={styles.windowBar}><AssistantMark size="sm" /> Your coding agent</header>
                <div className={styles.windowBody}>
                  <h3>Describe the screen.</h3>
                  <div className={styles.prompt}>
                    <p>{prompt}</p>
                    <MessageCopyButton text={prompt} label="Copy example prompt" />
                  </div>
                </div>
              </Card>
            </TabPanel>
            <TabPanel id={2} className={styles.panel}>
              <Card padding="none" className={styles.window}>
                <header className={styles.windowBar}>
                  <Icon as={ClipboardCheck} tone="primary" size="sm" /> Review the result
                </header>
                <div className={styles.windowBody}>
                  <div className={styles.project}>
                    <span className={styles.projectIcon}><Icon as={Code2} size="sm" /></span>
                    <div><h3>Website launch</h3><p>Projects · Example row</p></div>
                    <Badge variant="soft" tone="success" size="sm">On track</Badge>
                  </div>
                  <p>Try editing a row in the drawer. Then run the same checks the starter uses in CI.</p>
                  <div className={styles.codeLine}>
                    <code>pnpm check</code>
                    <MessageCopyButton text="pnpm check" label="Copy check command" />
                  </div>
                </div>
              </Card>
            </TabPanel>
          </div>
        </Tabs>
      </div>
    </div>
  </section>;
}
