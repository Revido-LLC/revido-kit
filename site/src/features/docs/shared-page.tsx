'use client';

import {Button, Spinner} from '@revido/kit';
import {StudioSlot, useStudio} from '../studio/provider';

/** The page somebody shared. Until the builder has drawn it, this says what happens, and what to do when it fails. */
export function SharedPage() {
  const {mounted, generation, error} = useStudio();
  const failed = Boolean(error) || generation === 'unavailable';
  return <>
    {!mounted && <div className="share-wait">
      <div role="status" className="grid justify-items-center gap-3">
        {failed
          ? <><h2>The shared page did not load</h2><p>The link may not be complete, or the connection was lost. Try again, or ask for a new link.</p></>
          : <><Spinner size="lg" label="" /><p>Loading the shared page…</p></>}
      </div>
      {failed && <Button variant="outline" onPress={() => location.reload()}>Try again</Button>}
    </div>}
    <StudioSlot mode="share" />
  </>;
}
