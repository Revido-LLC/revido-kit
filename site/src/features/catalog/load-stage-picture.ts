import type {ReactNode} from 'react';
import type {StagePicture} from './stage-pictures';

/**
 * Apart from the list of pictures, because the page of a component reads that list on the server. A page that runs on the
 * server starts with the scripts of everything behind an `import()` it can reach, which was 1 MB here.
 */
export async function loadStagePicture({from: [group, name]}: StagePicture): Promise<(() => ReactNode) | null> {
  if (group === 'open') return (await import('./showcase/open')).showcase[name] ?? null;
  return (await import('./showcase')).loadShowcase(group, name);
}
