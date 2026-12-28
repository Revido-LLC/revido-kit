'use client';

import {Fragment, useMemo, useRef, useState, type CSSProperties} from 'react';
import {ArrowUp, ArrowUpRight, Database, LayoutDashboard, MessageSquare, Plus, SwatchBook} from 'lucide-react';
import {Badge, Button, Card, CardDescription, CardHeader, CardTitle, ChatComposerShell, Conversation, Icon, InlineStatus, Label, Link, Message, MessageCopyButton, SegmentedControl, Textarea, TypingIndicator} from '@revido/kit';
import {createKitThemeSnapshot} from '@revido/kit/tokens';
import {StudioSlot, useStudio} from './provider';
import {BrandGuideDialog} from '../brand/brand-guide';
import {themeFromGuide} from '../brand/brand-model';
import {AssistantMark} from '../brand/assistant-mark';
import {defaultBrandDirection} from '../brand/brand-directions';
import {ProjectWorkspace} from '../home/project-workspace';
import {kitStarterUrl} from '../home/agent-start';
import {builderAgentPrompt} from './agent-handoff';
import {quickProjectEdits, studioStarters, type StudioSeed} from './starters';
import styles from './workspace.module.css';

const examples = [
  {label: 'Project dashboard', prompt: 'Create a project dashboard with a task table and project overview.'},
  {label: 'Client portal', prompt: 'Create a client portal with an overview of active projects.'},
  {label: 'Team workspace', prompt: 'Create a team directory and workspace overview.'},
];

const starterIds = Object.keys(studioStarters) as StudioSeed[];

type WorkspaceView = 'chat' | 'preview';
const workspaceViews: {value: WorkspaceView; label: string}[] = [
  {value: 'chat', label: 'Chat'},
  {value: 'preview', label: 'Preview'},
];

export function BuilderWorkspace({home = false}: {home?: boolean}) {
  const {mounted, generation, prompt, setPrompt, submit, submitting, turns, starter, startFresh, error, brand, setBrand, theme, openLiveData} = useStudio();
  const [brandOpen, setBrandOpen] = useState(false);
  const [view, setView] = useState<WorkspaceView>('chat');
  const composer = useRef<HTMLTextAreaElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const previewGuide = brand ?? (home ? defaultBrandDirection : null);
  const previewMode = previewGuide?.previewMode ?? theme;
  const previewTheme = useMemo(() => createKitThemeSnapshot(previewGuide ? themeFromGuide(previewGuide) : undefined, previewMode), [previewGuide, previewMode]);
  const previewStyle = { ...previewTheme.variables, colorScheme: previewMode } as CSSProperties;
  const unavailable = generation === 'unavailable';
  const lastReply = turns.at(-1)?.reply;
  const Container = home ? 'section' : 'main';
  const Heading = home ? 'h2' : 'h1';

  function fillComposer(value: string) {
    setPrompt(value);
    composer.current?.focus();
  }

  function openStarter(seed: StudioSeed) {
    startFresh(seed);
    setView('preview');
    requestAnimationFrame(() => previewHeading.current?.focus());
  }

  const editingStarter = Boolean(starter) || (home && !mounted && turns.length === 0);
  const suggestions = !editingStarter ? examples
    : starter === 'clients' ? [{label: 'Add a client details drawer', prompt: 'Add a client details drawer and keep the accounts table.'}]
    : starter === 'billing' ? [{label: 'Add an invoice details drawer', prompt: 'Add an invoice details drawer and keep the invoices table.'}]
    : quickProjectEdits;
  const placeholder = editingStarter || turns.some(turn => turn.reply && !turn.reply.failed)
    ? 'Describe what you want to change…'
    : 'A dashboard to track projects, deadlines, and tasks…';

  return (
    <Container id={home ? 'builder' : 'main-content'} tabIndex={-1} aria-labelledby="builder-title" className={home ? `${styles.workspace} ${styles.home}` : styles.workspace}>
      <header className={styles.heading}>
        <div>
          <Heading id="builder-title">{home ? 'Build with Kit' : 'Page builder'}</Heading>
          <p>{unavailable
            ? `Page generation is unavailable right now. You can still ${mounted ? 'open and download the starters' : 'try the working examples'}.`
            : home ? 'Tell the builder what to make or change in the preview.' : 'Build and refine a React page by chatting.'}</p>
        </div>
        <Link href="/docs" variant="subtle">{home ? 'Read the quickstart' : 'Quickstart'} <Icon as={ArrowUpRight} size="sm" /></Link>
      </header>

      <div className={styles.mobileViews}>
        <SegmentedControl aria-label="Workspace view" value={view} onChange={setView} options={workspaceViews} />
      </div>
      <div className={styles.layout} data-view={view}>
        <Card className={styles.chat} padding="none" role="region" aria-label="Builder chat" data-empty={turns.length === 0 || undefined}>
          <div className={styles.toolbar}>
            <h2><Icon as={MessageSquare} size="sm" /> Chat</h2>
            <div className={styles.toolbarActions}>
              {!home && mounted && <Button aria-label="Live npm data" title="Live npm data" variant="ghost" size="icon" shape="control" onPress={openLiveData}>
                <Icon as={Database} size="sm"/>
              </Button>}
              <Button aria-label="Change brand style" title="Change brand style" variant="ghost" size="icon" shape="control"
                href={home ? '#brand-studio' : undefined} onPress={home ? undefined : () => setBrandOpen(true)}>
                <Icon as={SwatchBook} size="sm"/>
              </Button>
              <Button variant="ghost" size="sm" shape="control" onPress={() => {startFresh(); composer.current?.focus();}}>
                <Icon as={Plus} size="sm" /> New chat
              </Button>
            </div>
          </div>
          <Conversation width="full" density="compact" aria-label="Builder conversation" isBusy={submitting} scrollClassName={styles.log}
            footer={
              <form className={styles.form} onSubmit={event => {event.preventDefault(); submit();}}>
                {error && <InlineStatus tone="danger" role="alert">{error}</InlineStatus>}
                {generation === 'connecting' && !error && <InlineStatus tone="info" role="status">Connecting to the builder…</InlineStatus>}
                {unavailable && !error && <InlineStatus tone="warning" role="status">Page generation is unavailable right now.</InlineStatus>}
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
                  trailing={<Button
                    type="submit"
                    aria-label="Send"
                    title="Send"
                    size="icon"
                    shape="control"
                    className={styles.send}
                    disabled={generation !== 'ready' || (!submitting && !prompt.trim())}
                    pending={submitting}
                  >
                    <Icon as={ArrowUp} size="md" tone="inherit" />
                  </Button>}
                />
                {unavailable
                  ? <div className={styles.handoff}>
                      <p id="builder-quota" className={styles.quota}>Write your idea, then copy it as a prompt for your own coding agent.</p>
                      <MessageCopyButton text={builderAgentPrompt(prompt)} label="Copy prompt for a coding agent" />
                    </div>
                  : <p id="builder-quota" className={styles.quota}>3 AI requests per session each UTC day.</p>}
              </form>
            }
          >
            {turns.length === 0 && unavailable && <div className={styles.welcome}>
              <Message from="assistant" author="Revido Builder" identity="inline" avatar={<AssistantMark size="lg" />}>
                I can’t create or change pages right now. {mounted ? 'Open a starter to see it in the preview, then download it as a React project.' : 'Try the example in the preview, run a working page, or start from the Next.js project.'}
              </Message>
              {mounted && <div className={styles.suggestions} role="group" aria-label="Starters">
                {starterIds.map(seed => <Button key={seed} variant="outline" size="sm" onPress={() => openStarter(seed)}>{studioStarters[seed].title}</Button>)}
              </div>}
              <div className={styles.alternatives}>
                <Link href="/examples">Run a working example <Icon as={ArrowUpRight} size="sm" /></Link>
                <Link href={kitStarterUrl}>Get the Next.js starter</Link>
              </div>
            </div>}
            {turns.length === 0 && !unavailable && <div className={styles.welcome}>
              <Message from="assistant" author="Revido Builder" identity="inline" avatar={<AssistantMark size="lg" />}>
                {editingStarter ? 'What would you change about this screen?' : 'Describe a page to get started. Once it’s ready, tell me what you’d like to change.'}
              </Message>
              <div className={styles.suggestions}>
                {suggestions.map(example => <Button key={example.label} variant="outline" size="sm" onPress={() => fillComposer(example.prompt)}>{example.label}</Button>)}
              </div>
            </div>}
            {turns.map(turn => <Fragment key={turn.id}>
              <Message from="user" className={styles.message}>{turn.prompt}</Message>
              {turn.reply && <Message from="assistant" author="Revido Builder" identity="inline" avatar={<AssistantMark size="lg" />}
                actions={turn.reply.failed && !prompt && !submitting
                  ? <Button size="xs" variant="ghost" onPress={() => fillComposer(turn.prompt)}>Edit and retry</Button>
                  : undefined}
              >{turn.reply.text}</Message>}
            </Fragment>)}
            {lastReply && !lastReply.failed && !submitting && <Button variant="secondary" shape="control" className={styles.viewUpdate} onPress={() => {
              setView('preview');
              requestAnimationFrame(() => previewHeading.current?.focus());
            }}>View updated preview</Button>}
            {submitting && <TypingIndicator avatar={<AssistantMark size="lg" />} label="Updating your preview" />}
          </Conversation>
          {!home && <BrandGuideDialog isOpen={brandOpen} onOpenChange={setBrandOpen} value={brand} onChange={setBrand} />}
        </Card>

        <Card className={styles.preview} padding="none" role="region" aria-label="Page preview">
          <div className={styles.toolbar}>
            <h2 ref={previewHeading} tabIndex={-1}><Icon as={LayoutDashboard} size="sm" /> Page preview</h2>
            <Badge variant="soft" tone="neutral">Sample data</Badge>
          </div>
          <div className={`site-grid ${styles.canvas}`} style={previewStyle} data-brand-preview={previewGuide ? previewMode : undefined}>
            <StudioSlot mode={home?'embedded':'workspace'} initialSeed={home?'projects':undefined} previewTheme={previewTheme} />
            {!mounted && (home || unavailable) && <ProjectWorkspace />}
            {!mounted && !home && !unavailable && <div className={styles.emptyPlace}><Card className={styles.empty} padding="sm">
              <CardHeader>
                <CardTitle>{error ? 'Preview unavailable' : 'Your page will appear here'}</CardTitle>
                <CardDescription>{error ? 'Refresh the page to reconnect.' : 'Send a message to start building.'}</CardDescription>
              </CardHeader>
            </Card></div>}
          </div>
        </Card>
      </div>
    </Container>
  );
}
