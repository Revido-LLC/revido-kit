'use client';

import {useState} from 'react';
import {Button, Card, Icon, InlineStatus, Link, TextField} from '@revido-llc/kit';
import {SwatchBook} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {BrandGuideDialog} from '../features/brand/brand-guide';
import {positioning} from '../features/home/positioning';
import {ProjectWorkspace} from '../features/home/project-workspace';
import {useStudio} from '../features/studio/provider';

const examples = ['Project dashboard', 'Client portal', 'Task board', 'Settings'];

export default function Home() {
  const router = useRouter();
  const {generationAvailable, prompt, error, setPrompt, submit, submitting, brand, setBrand} = useStudio();
  const [brandOpen, setBrandOpen] = useState(false);
  const generate = () => {
    if (generationAvailable) {
      if (submit() || !prompt.trim() || submitting) router.push('/build');
      return;
    }
    document.getElementById('curated-example')?.scrollIntoView({block: 'start'});
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-8 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-foreground-secondary">Try editing a task. Changes reset when you reload.</p>
        <Link href="/docs" variant="subtle">Read the quickstart</Link>
      </div>
      <ProjectWorkspace />
      <section id="compose" className="flex w-full max-w-3xl flex-col gap-3 self-center" aria-labelledby="compose-heading">
        <h2 id="compose-heading" className="text-xl font-semibold">Build a page</h2>
        <Card className="composer" padding="md">
          <TextField multiline label="What page do you want to build?" value={prompt} onChange={setPrompt} placeholder="A client dashboard with project progress, invoices, and recent activity" inputClassName="composer-input" />
          <div className="composer-foot">
            <span>Try an example</span>
            {examples.map(item => <Button key={item} variant="outline" size="xs" onPress={() => setPrompt(`Create a ${item.toLowerCase()}`)}>{item}</Button>)}
            <span className="composer-actions">
              <Button variant="outline" size="sm" onPress={() => setBrandOpen(true)}><Icon as={SwatchBook} size="sm" />{brand?.name ?? 'Brand guide'}</Button>
              <Button size="lg" onPress={generate}>{positioning.submit}</Button>
            </span>
          </div>
          {error && <InlineStatus tone="danger" role="alert">{error}</InlineStatus>}
          {!generationAvailable && !error && <InlineStatus tone="info">Page generation is being connected. You can edit tasks in the example workspace above.</InlineStatus>}
          <BrandGuideDialog isOpen={brandOpen} onOpenChange={setBrandOpen} value={brand} onChange={setBrand} />
        </Card>
      </section>
    </main>
  );
}
