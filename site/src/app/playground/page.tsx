import {Playground} from '../../features/playground/playground';
import {playgroundEntries} from '../../features/playground/entries';
import {findProblems} from '../../features/playground/readability';
import {pageMetadata} from '../../features/seo/metadata';

export const metadata = pageMetadata({path: '/playground', title: 'Theme editor — make Revido Kit look like you', description: 'Click any part of a real app and change its color, corners, depth and lines, in light and dark. Checks contrast as you go. Share the theme as a link, or take the code to your app or agent.'});

const problems = findProblems({});

// Lets `pnpm look` tell this checkout's dev server from another one on the same port.
const checkout = process.env.NODE_ENV === 'development' ? process.cwd() : undefined;

export default function PlaygroundPage() {
  return <div className="playground-page" data-checkout={checkout}><Playground entries={playgroundEntries} problems={problems} /></div>;
}
