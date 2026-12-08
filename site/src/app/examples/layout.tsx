import {pageMetadata} from '../../features/seo/metadata';

// The examples index is a client component, so its metadata lives here. Each workflow page sets its own.
export const metadata = pageMetadata({path: '/examples', title: 'Examples — working React workflows and starters', description: 'Run working React workflows built with Revido Kit, from invoice review to monitor settings, or open a starter page in the builder.'});

export default function ExamplesLayout({children}: {children: React.ReactNode}) {
  return children;
}
