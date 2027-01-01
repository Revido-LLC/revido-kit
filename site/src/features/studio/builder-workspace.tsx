'use client';

import {Fragment, useMemo, useRef, useState, type CSSProperties} from 'react';
import {ArrowUp, Check, Copy, Database, LayoutDashboard, MessageSquare, Plus} from 'lucide-react';
import {Badge, Button, Card, ChatComposerShell, Conversation, Icon, InlineStatus, Label, Link, Message, SegmentedControl, Textarea, TypingIndicator} from '@revido/kit';
import {createKitThemeSnapshot} from '@revido/kit/tokens';
import {StudioSlot, useStudio} from './provider';
import {themeFromGuide} from '../brand/brand-model';
import {PAGE_BUILDER} from '../seo/site';
import {AssistantMark} from '../brand/assistant-mark';
import {ProjectWorkspace} from '../home/project-workspace';
import {kitStarterUrl} from '../home/agent-start';
import {builderAgentPrompt} from './agent-handoff';
import {quickProjectEdits, studioStarters, type StudioSeed} from './starters';
import styles from './workspace.module.css';

const ideas = [
  {label: 'Project dashboard', prompt: 'Create a project dashboard with a task table and project overview.'},
  {label: 'Client portal', prompt: 'Create a client portal with an overview of active projects.'},
  {label: 'Team workspace', prompt: 'Create a team directory and workspace overview.'},
];
const starterOptions = (Object.keys(studioStarters) as StudioSeed[]).map(value => ({value, label: studioStarters[value].title}));

type WorkspaceView = 'chat' | 'preview';
const workspaceViews: {value: WorkspaceView; label: string}[] = [{value: 'chat', label: 'Chat'}, {value: 'preview', label: 'Preview'}];

function usePreviewTheme() {
  const {brand, theme} = useStudio();
  const mode = brand?.previewMode ?? theme;
  const snapshot = useMemo(() => createKitThemeSnapshot(brand ? themeFromGuide(brand) : undefined, mode), [brand, mode]);
  return {snapshot, style: {...snapshot.variables, colorScheme: mode} as CSSProperties, mode: brand ? mode : undefined};
}

/** The chat when this site can generate pages, and otherwise the two things that work without it: a prompt and the starters. */
export function BuilderWorkspace() {
  const {generation} = useStudio();
  return generation === 'ready' ? <ChatWorkspace /> : <IdeaWorkspace />;
}

/** Copies the prompt and says so; the button is the page's main action. */
function CopyPrompt({text}: {text: string}) {
  const [state, setState] = useState<{text: string; done: boolean}>();
  const current = state?.text === text ? state : undefined;
  return <div className={styles.copy}>
    <Button size="lg" onPress={() => {void navigator.clipboard.writeText(text).then(() => setState({text, done: true}), () => setState({text, done: false}));}}>
      <Icon as={current?.done ? Check : Copy} />{current?.done ? 'Prompt copied' : 'Copy the prompt'}
    </Button>
    <p role="status">{current ? (current.done ? 'Paste it into your coding agent.' : 'Your browser did not allow copying. Select the text instead.') : ''}</p>
  </div>;
}

function IdeaWorkspace() {
  const {mounted, error, prompt, setPrompt, starter, startFresh, openLiveData} = useStudio();
  const {snapshot, style, mode} = usePreviewTheme();
  const field = useRef<HTMLTextAreaElement>(null);
  const text = builderAgentPrompt(prompt);
  const shown = starter ?? 'projects';
  function openStarter(seed: StudioSeed) {
    const idea = prompt;
    startFresh(seed);
    // A new starter clears the chat's draft; here the draft is the reader's own idea.
    if (idea) setPrompt(idea);
  }
  return <main id="main-content" tabIndex={-1} aria-labelledby="builder-title" className={styles.idea}>
    <div className={styles.start}><header className={styles.intro}>
      <h1 id="builder-title">Describe a page. Your agent builds it.</h1>
      <p>Write what you need. You get a prompt that tells Claude Code, Codex, Cursor or another coding agent how to build it with the Kit.</p>
    </header>

    <div className={styles.write}>
      <form className={styles.brief} onSubmit={event => event.preventDefault()}>
        <Label htmlFor="build-prompt">What page do you want to build?</Label>
        <Textarea id="build-prompt" ref={field} rows={7} value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="A dashboard to track projects, deadlines and tasks" />
        <div className={styles.ideas} role="group" aria-label="Ideas">
          {ideas.map(idea => <Button key={idea.label} variant="outline" size="sm" onPress={() => {setPrompt(idea.prompt); field.current?.focus();}}>{idea.label}</Button>)}
        </div>
        <CopyPrompt text={text} />
        <p role="status" className={styles.note}>{error || 'This page writes the text. Your coding agent builds the page in your own project.'}</p>
      </form>
      <section className={styles.prompt} aria-labelledby="prompt-title">
        <h2 id="prompt-title">What your agent gets</h2>
        <pre dir="ltr" tabIndex={0} aria-labelledby="prompt-title">{text}</pre>
      </section>
    </div></div>

    <section className={styles.starters} aria-labelledby="starters-title">
      <div className={styles.startersHead}>
        <h2 id="starters-title">Or start from a working page</h2>
        <p>{mounted ? 'Open one, try it, and download it as a React project.' : 'Try it here with sample data. It is built with the same components you install.'}</p>
      </div>
      <div className={styles.poster}>
        {mounted && <div className={styles.posterBar}><SegmentedControl aria-label="Starter" size="lg" value={shown} onChange={openStarter} options={starterOptions} /></div>}
        <div className={styles.window} style={style} data-brand-preview={mode} role="region" aria-label="Page preview">
          <StudioSlot mode="workspace" initialSeed="projects" previewTheme={snapshot} />
          {!mounted && <ProjectWorkspace />}
        </div>
        <div className={styles.posterFoot}>
          <p>{studioStarters[shown].title}, with sample data</p>
          {mounted && <Button variant="outline" onPress={openLiveData}><Icon as={Database} />Live npm data</Button>}
        </div>
      </div>
      <div className={styles.more}>
        <Button variant="outline" size="lg" href="/examples">See all examples</Button>
        <Button variant="ghost" size="lg" href={kitStarterUrl}>Get the Next.js starter</Button>
      </div>
    </section>
  </main>;
}

function ChatWorkspace() {
  const {prompt, setPrompt, submit, submitting, turns, starter, startFresh, error, openLiveData} = useStudio();
  const {snapshot, style, mode} = usePreviewTheme();
  const [view, setView] = useState<WorkspaceView>('chat');
  const composer = useRef<HTMLTextAreaElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const lastReply = turns.at(-1)?.reply;

  function fillComposer(value: string) {
    setPrompt(value);
    composer.current?.focus();
  }

  const suggestions = !starter ? ideas
    : starter === 'clients' ? [{label: 'Add a client details drawer', prompt: 'Add a client details drawer and keep the accounts table.'}]
    : starter === 'billing' ? [{label: 'Add an invoice details drawer', prompt: 'Add an invoice details drawer and keep the invoices table.'}]
    : quickProjectEdits;
  const placeholder = starter || turns.some(turn => turn.reply && !turn.reply.failed)
    ? 'Describe what you want to change'
    : 'A dashboard to track projects, deadlines and tasks';

  return (
    <main id="main-content" tabIndex={-1} aria-labelledby="builder-title" className={styles.workspace}>
      <header className={styles.heading}>
        <h1 id="builder-title">Page builder</h1>
        <p>Build a React page by chatting. <Link href="/docs">Read the quickstart</Link></p>
      </header>
      <div className={styles.mobileViews}>
        <SegmentedControl aria-label="Workspace view" value={view} onChange={setView} options={workspaceViews} />
      </div>
      <div className={styles.layout} data-view={view}>
        <Card className={styles.chat} padding="none" role="region" aria-label="Builder chat" data-empty={turns.length === 0 || undefined}>
          <div className={styles.toolbar}>
            <h2><Icon as={MessageSquare} size="sm" /> Chat</h2>
            <div className={styles.toolbarActions}>
              <Button aria-label="Live npm data" title="Live npm data" variant="ghost" size="icon" shape="control" onPress={openLiveData}><Icon as={Database} size="sm" /></Button>
              <Button variant="ghost" size="sm" shape="control" onPress={() => {startFresh(); composer.current?.focus();}}><Icon as={Plus} size="sm" /> New chat</Button>
            </div>
          </div>
          <Conversation width="full" density="compact" aria-label="Builder conversation" isBusy={submitting} scrollClassName={styles.log}
            footer={
              <form className={styles.form} onSubmit={event => {event.preventDefault(); submit();}}>
                {error && <InlineStatus tone="danger" role="alert">{error}</InlineStatus>}
                <ChatComposerShell
                  className={styles.composer}
                  editor={<>
                    <Label htmlFor="build-prompt" className="sr-only">What page do you want to build?</Label>
                    <Textarea
                      id="build-prompt"
                      ref={composer}
                      variant="ghost"
                      className={styles.composerPrompt}
                      aria-describedby="builder-quota"
                      value={prompt}
                      onChange={event => setPrompt(event.target.value)}
                      onKeyDown={event => {
                        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                          event.preventDefault();
                          submit();
                        }
                      }}
                      placeholder={placeholder}
                      rows={2}
                    />
                  </>}
                  trailing={<Button type="submit" aria-label="Send" title="Send" size="icon-lg" shape="control" disabled={!submitting && !prompt.trim()} pending={submitting}>
                    <Icon as={ArrowUp} size="md" tone="inherit" />
                  </Button>}
                />
                <p id="builder-quota" className={styles.quota}>3 AI requests per session each UTC day.</p>
              </form>
            }
          >
            {turns.length === 0 && <div className={styles.welcome}>
              <Message from="assistant" author={PAGE_BUILDER.title} identity="inline" avatar={<AssistantMark size="lg" />}>
                {starter ? 'What would you change about this screen?' : 'Describe a page to get started. Once it’s ready, tell me what you’d like to change.'}
              </Message>
              <div className={styles.ideas}>
                {suggestions.map(example => <Button key={example.label} variant="outline" size="sm" onPress={() => fillComposer(example.prompt)}>{example.label}</Button>)}
              </div>
            </div>}
            {turns.map(turn => <Fragment key={turn.id}>
              <Message from="user" className={styles.message}>{turn.prompt}</Message>
              {turn.reply && <Message from="assistant" author={PAGE_BUILDER.title} identity="inline" avatar={<AssistantMark size="lg" />}
                actions={turn.reply.failed && !prompt && !submitting
                  ? <Button size="xs" variant="ghost" onPress={() => fillComposer(turn.prompt)}>Edit and retry</Button>
                  : undefined}
              >{turn.reply.text}</Message>}
            </Fragment>)}
            {lastReply && !lastReply.failed && !submitting && <div className={styles.viewUpdate}><Button variant="secondary" shape="control" onPress={() => {
              setView('preview');
              requestAnimationFrame(() => previewHeading.current?.focus());
            }}>View updated preview</Button></div>}
            {submitting && <TypingIndicator avatar={<AssistantMark size="lg" />} label="Updating your preview" />}
          </Conversation>
        </Card>

        <Card className={styles.preview} padding="none" role="region" aria-label="Page preview">
          <div className={styles.toolbar}>
            <h2 ref={previewHeading} tabIndex={-1}><Icon as={LayoutDashboard} size="sm" /> Page preview</h2>
            <Badge variant="soft" tone="neutral">Sample data</Badge>
          </div>
          <div className={styles.canvas} style={style} data-brand-preview={mode}>
            <StudioSlot mode="workspace" initialSeed="projects" previewTheme={snapshot} />
          </div>
        </Card>
      </div>
    </main>
  );
}
