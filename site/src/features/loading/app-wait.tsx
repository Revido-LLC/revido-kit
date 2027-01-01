import {Spinner} from '@revido/kit';

/** Behind the frame of an app while the app is on its way. The words are for screen readers; the sign is for everybody else. */
export function AppWait({isDrawn}: {isDrawn: boolean}) {
  return <div className="app-wait">
    {isDrawn ? null : <Spinner size="lg" label="" />}
    <p role="status" className="sr-only">{isDrawn ? 'The app is ready' : 'Loading the app'}</p>
  </div>;
}
