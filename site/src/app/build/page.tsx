'use client';

import {useState} from 'react';
import {ArrowRight, LayoutDashboard, Sparkles, SwatchBook, WandSparkles} from 'lucide-react';
import {Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Icon, InlineStatus, Label, Link, Textarea} from '@revido-llc/kit';
import {StudioSlot, useStudio} from '../../features/studio/provider';
import {BrandGuideDialog} from '../../features/brand/brand-guide';
import styles from './workspace.module.css';

const examples = [
  {label: 'Project dashboard', prompt: 'Create a project dashboard with a task table and project overview.'},
  {label: 'Client portal', prompt: 'Create a client portal with an overview of active projects.'},
  {label: 'Team workspace', prompt: 'Create a team directory and workspace overview.'},
];

export default function Build() {
  const {mounted, generationAvailable, prompt, setPrompt, submit, error, brand, setBrand} = useStudio();
  const [noted, setNoted] = useState(false);
  const [brandOpen,setBrandOpen]=useState(false);
  return <main className={styles.workspace}>
    <div className={styles.heading}>
      <div>
        <div className={styles.kicker}><Icon as={Sparkles} size="sm" tone="primary" /> REVIDO KIT BUILDER <Badge variant="soft" tone="primary">Preview</Badge></div>
        <h1>From an idea to a page.</h1>
        <p>Describe what you need. Build on a foundation of real Kit components.</p>
      </div>
      <Link href="/components" className={styles.explore}>Explore components <Icon as={ArrowRight} size="sm" /></Link>
    </div>

    <div className={styles.layout}>
      <aside aria-label="Page instructions" className={styles.sidebar}>
        <Card className={styles.composer}>
          <CardHeader>
            <div className={styles.sectionEyebrow}><Icon as={WandSparkles} size="sm" tone="primary" /> YOUR PROMPT</div>
            <CardTitle>What are you building?</CardTitle>
            <CardDescription>Start with a page, then refine it with follow-up instructions.</CardDescription>
          </CardHeader>
          <CardContent className={styles.form}>
            <Label htmlFor="build-prompt">What page do you want to build?</Label>
            <Textarea id="build-prompt" value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="A dashboard to track projects, deadlines and tasks…" rows={6} />
            <div className={styles.actionRow}><Button variant="outline" size="sm" onPress={() => setBrandOpen(true)} title="Brand guide"><Icon as={SwatchBook} size="sm" />{brand?.name ?? 'Brand guide'}</Button><Button onPress={generationAvailable ? submit : () => setNoted(true)}>Generate a page <Icon as={ArrowRight} size="sm" /></Button></div>
            {error && <InlineStatus tone="danger" role="alert">{error}</InlineStatus>}
            <BrandGuideDialog isOpen={brandOpen} onOpenChange={setBrandOpen} value={brand} onChange={setBrand} />
            {!generationAvailable && !error && <InlineStatus tone="info" role="status">{noted ? <>Still connecting. In the meantime, <Link href="/examples">explore the curated examples</Link>.</> : 'Page generation is being connected.'}</InlineStatus>}
          </CardContent>
        </Card>

        <div className={styles.suggestions}>
          <div className={styles.suggestionsTitle}>Need a starting point?</div>
          <p>Try one of these ideas and make it your own.</p>
          <div className={styles.exampleList}>{examples.map(example => <Button key={example.label} variant="outline" size="sm" onPress={() => setPrompt(example.prompt)}>{example.label} <Icon as={ArrowRight} size="xs" /></Button>)}</div>
        </div>
        <p className={styles.allowance}>Early preview · Up to three generation or edit attempts per session each UTC day. Generated pages use sample data.</p>
      </aside>

      <section className={styles.canvas} aria-label="Page preview">
        <div className={styles.canvasToolbar}>
          <div className={styles.canvasTitle}><Icon as={LayoutDashboard} size="sm" tone="secondary" /><span>Page preview</span><Badge variant="soft" tone="neutral">Sample data</Badge></div>
          <span className={styles.previewHint}>Built with Revido Kit</span>
        </div>
        <div className={styles.canvasBody}>
          <StudioSlot mode="workspace" />
          {!mounted && <Card className={styles.empty}><CardHeader><CardTitle>{error ? 'Preview unavailable' : 'Ready when you are'}</CardTitle><CardDescription>{error ? 'The preview could not connect. Try refreshing the page.' : 'The builder is connecting. In the meantime, explore what you can build with the Kit.'}</CardDescription></CardHeader><CardContent><Button variant="outline" href="/components">Explore components <Icon as={ArrowRight} size="sm" /></Button></CardContent></Card>}
        </div>
      </section>
    </div>
  </main>;
}
