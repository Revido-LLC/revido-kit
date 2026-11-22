'use client';

import {Fragment, useRef, useState} from 'react';
import {ArrowUp, LayoutDashboard, MessageSquare, SwatchBook} from 'lucide-react';
import {Badge, Button, Card, CardDescription, CardHeader, CardTitle, Conversation, Icon, InlineStatus, Label, Link, Message, Textarea, TypingIndicator} from '@revido-llc/kit';
import {StudioSlot, useStudio} from '../../features/studio/provider';
import {BrandGuideDialog} from '../../features/brand/brand-guide';
import styles from './workspace.module.css';

const examples = [
  {label: 'Project dashboard', prompt: 'Create a project dashboard with a task table and project overview.'},
  {label: 'Client portal', prompt: 'Create a client portal with an overview of active projects.'},
  {label: 'Team workspace', prompt: 'Create a team directory and workspace overview.'},
];

export default function Build() {
  const {mounted, generationAvailable, prompt, setPrompt, submit, submitting, turns, error, brand, setBrand} = useStudio();
  const [brandOpen, setBrandOpen] = useState(false);
  const composer = useRef<HTMLTextAreaElement>(null);

  function fillComposer(value: string) {
    setPrompt(value);
    composer.current?.focus();
  }

  const placeholder = turns.some(turn => turn.reply && !turn.reply.failed)
    ? 'Describe what you want to change…'
    : 'A dashboard to track projects, deadlines, and tasks…';

  return (
    <main className={styles.workspace}>
      <header className={styles.heading}>
        <h1>Page builder</h1>
        <Link href="/docs">Quickstart</Link>
      </header>

      <div className={styles.layout}>
        <Card className={styles.chat} padding="none" role="region" aria-label="Builder chat">
          <div className={styles.toolbar}>
            <h2><Icon as={MessageSquare} size="sm" /> Chat</h2>
            <Button
              aria-label={brand ? `Brand guide for ${brand.name}` : 'Brand guide'}
              variant="ghost"
              size="sm"
              onPress={() => setBrandOpen(true)}
            >
              <Icon as={SwatchBook} size="sm" /> Brand guide
            </Button>
          </div>
          <Conversation width="full" density="compact" aria-label="Builder conversation" isBusy={submitting} scrollClassName={styles.log}
            footer={
              <form className={styles.form} onSubmit={event => {event.preventDefault(); submit();}}>
                {error && <InlineStatus tone="danger" role="alert">{error}</InlineStatus>}
                {!generationAvailable && !error && <InlineStatus tone="info" role="status">Page generation is being connected.</InlineStatus>}
                <Label htmlFor="build-prompt" className="sr-only">What page do you want to build?</Label>
                <Textarea
                  id="build-prompt"
                  ref={composer}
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
                <div className={styles.composerActions}>
                  <p>3 generation or edit attempts per session each UTC day.</p>
                  <Button type="submit" size="sm" disabled={!generationAvailable || (!submitting && !prompt.trim())} pending={submitting}>
                    Send <Icon as={ArrowUp} size="sm" />
                  </Button>
                </div>
              </form>
            }
          >
            {turns.length === 0 && <div className={styles.welcome}>
              <Message from="assistant" author="Revido Builder" identity="inline">
                Describe a page to get started. Once it’s ready, tell me what you’d like to change.
              </Message>
              <div className={styles.suggestions}>
                {examples.map(example => <Button key={example.label} variant="outline" size="sm" onPress={() => fillComposer(example.prompt)}>{example.label}</Button>)}
              </div>
            </div>}
            {turns.map(turn => <Fragment key={turn.id}>
              <Message from="user" className={styles.message}>{turn.prompt}</Message>
              {turn.reply && <Message from="assistant" author="Revido Builder" identity="inline"
                actions={turn.reply.failed && !prompt && !submitting
                  ? <Button size="xs" variant="ghost" onPress={() => fillComposer(turn.prompt)}>Edit and retry</Button>
                  : undefined}
              >{turn.reply.text}</Message>}
            </Fragment>)}
            {submitting && <TypingIndicator label="Updating your preview" />}
          </Conversation>
          <BrandGuideDialog isOpen={brandOpen} onOpenChange={setBrandOpen} value={brand} onChange={setBrand} />
        </Card>

        <Card className={styles.preview} padding="none" role="region" aria-label="Page preview">
          <div className={styles.toolbar}>
            <h2><Icon as={LayoutDashboard} size="sm" /> Page preview</h2>
            <Badge variant="soft" tone="neutral">Sample data</Badge>
          </div>
          <div className={styles.canvas}>
            <StudioSlot mode="workspace" />
            {!mounted && <Card className={styles.empty} padding="sm">
              <CardHeader>
                <CardTitle>{error ? 'Preview unavailable' : 'Your page will appear here'}</CardTitle>
                <CardDescription>{error ? 'Refresh the page to reconnect.' : 'Send a message to start building.'}</CardDescription>
              </CardHeader>
            </Card>}
          </div>
        </Card>
      </div>
    </main>
  );
}
