'use client';

import {Button, Card, Label, Link, Textarea} from '@revido-llc/kit';
import {StudioSlot, useStudio} from '../../features/studio/provider';

export default function Build(){
  const {mounted,generationAvailable,prompt,setPrompt,submit,error}=useStudio();
  return <main className="document">
    <Link href="/" className="document-back">← Revido Kit</Link>
    <div className="document-head">
      <span>PAGE COMPOSER</span>
      <h1>Make a page your own.</h1>
      <p>Compose a page with Revido Kit and sample data.</p>
      <p>This early preview allows up to three generation or edit attempts per session each UTC day.</p>
      <div className="build-composer">
        <Label htmlFor="build-prompt">What page do you want to build?</Label>
        <Textarea id="build-prompt" value={prompt} onChange={event=>setPrompt(event.target.value)} />
        <Button onPress={submit} disabled={!generationAvailable}>Generate a page</Button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!generationAvailable&&<p>Page generation is being connected.</p>}
    </div>
    <StudioSlot mode="workspace"/>
    {!mounted&&<Card className="doc-panel"><h2>Explore the Kit</h2><p>The studio is not available yet; your draft remains in this tab.</p><Link href="/components">Explore components ↗</Link></Card>}
  </main>;
}
