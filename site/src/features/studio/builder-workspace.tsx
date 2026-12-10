'use client';

import {Fragment, useMemo, useRef, useState, type CSSProperties} from 'react';
import {ArrowUp, ArrowUpRight, Database, LayoutDashboard, MessageSquare, Plus, SwatchBook} from 'lucide-react';
import {Badge, Button, Card, CardDescription, CardHeader, CardTitle, ChatComposerShell, Conversation, Icon, InlineStatus, Label, Link, Message, SegmentedControl, Textarea, TypingIndicator} from '@revido/kit';
import {createKitThemeSnapshot} from '@revido/kit/tokens';
import {StudioSlot, useStudio} from './provider';
import {BrandGuideDialog} from '../brand/brand-guide';
import {themeFromGuide} from '../brand/brand-model';
import {AssistantMark} from '../brand/assistant-mark';
import {defaultBrandDirection} from '../brand/brand-directions';
import {ProjectWorkspace} from '../home/project-workspace';
import {quickProjectEdits} from './starters';
import styles from './workspace.module.css';

const examples = [
  {label: 'Project dashboard', prompt: 'Create a project dashboard with a task table and project overview.'},
  {label: 'Client portal', prompt: 'Create a client portal with an overview of active projects.'},
  {label: 'Team workspace', prompt: 'Create a team directory and workspace overview.'},
];

type WorkspaceView = 'chat' | 'preview';
const workspaceViews: {value: WorkspaceView; label: string}[] = [
  {value: 'chat', label: 'Chat'},
  {value: 'preview', label: 'Preview'},
];

export function BuilderWorkspace({home = false}: {home?: boolean}) {
  const {mounted, generationAvailable, prompt, setPrompt, submit, submitting, turns, starter, startFresh, error, brand, setBrand, theme, openLiveData} = useStudio();
  const [brandOpen, setBrandOpen] = useState(false);
  const [view, setView] = useState<WorkspaceView>('chat');
  const composer = useRef<HTMLTextAreaElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const previewGuide = brand ?? (home ? defaultBrandDirection : null);
  const previewMode = previewGuide?.previewMode ?? theme;
  const previewTheme = useMemo(() => createKitThemeSnapshot(previewGuide ? themeFromGuide(previewGuide) : undefined, previewMode), [previewGuide, previewMode]);
  const previewStyle = { ...previewTheme.variables, colorScheme: previewMode } as CSSProperties;
  const lastReply = turns.at(-1)?.reply;
  const Container = home ? 'section' : 'main';
  const Heading = home ? 'h2' : 'h1';

  function fillComposer(value: string) {
    setPrompt(value);
    composer.current?.focus();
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
          <p>{home ? 'Tell the builder what to make or change in the preview.' : 'Build and refine a React page by chatting.'}</p>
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
                {!generationAvailable && !error && <InlineStatus tone="info" role="status">Page generation is being connected.</InlineStatus>}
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
                    disabled={!generationAvailable || (!submitting && !prompt.trim())}
                    pending={submitting}
                  >
                    <Icon as={ArrowUp} size="md" tone="inherit" />
                  </Button>}
                />
                <p id="builder-quota" className={styles.quota}>3 AI requests per session each UTC day.</p>
              </form>
            }
          >
            {turns.length === 0 && <div className={styles.welcome}>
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
            {!mounted && home && <ProjectWorkspace />}
            {!mounted && !home && <Card className={styles.empty} padding="sm">
              <CardHeader>
                <CardTitle>{error ? 'Preview unavailable' : 'Your page will appear here'}</CardTitle>
                <CardDescription>{error ? 'Refresh the page to reconnect.' : 'Send a message to start building.'}</CardDescription>
              </CardHeader>
            </Card>}
          </div>
        </Card>
      </div>
    </Container>
  );
}
