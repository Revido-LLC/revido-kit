import {BuilderWorkspace} from '../../features/studio/builder-workspace';
import {pageMetadata} from '../../features/seo/metadata';

export const metadata = pageMetadata({path: '/build', title: 'Builder — make a React page by chatting', description: 'Describe a page and the builder composes it from Revido Kit components. Adjust it in conversation, then copy the React code or share a link.'});

export default function BuildPage() {
  return <BuilderWorkspace />;
}
