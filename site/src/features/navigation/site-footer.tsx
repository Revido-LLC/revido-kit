import {Link} from '@revido/kit';
import kitPackage from '@revido/kit/package.json';
import {RevidoMark} from '../brand/revido-mark';
import {GITHUB_URL} from './site-links';

const COLUMNS = [
  {title: 'Use the Kit', links: [['Docs', '/docs'], ['Components', '/components'], ['Examples', '/examples'], ['Page builder', '/build']]},
  {title: 'Make it yours', links: [['Colors', '/colors'], ['Theme editor', '/playground']]},
  {title: 'For coding agents', links: [['Agent guide', '/docs#coding-agents'], ['llms.txt', '/llms.txt'], ['llms-full.txt', '/llms-full.txt']]},
  {title: 'Project', links: [['GitHub', GITHUB_URL], ['npm', 'https://www.npmjs.com/package/@revido/kit'], ['Meet Revido', 'https://revido.co']]},
] as const;

export function SiteFooter() {
  return <footer className="site-footer"><div className="site-footer-inner">
    <div className="site-footer-about">
      <Link variant="subtle" underline={false} href="/"><span className="brand"><RevidoMark size={26} className="brand-mark" tone="brand" /><span>Revido <b>Kit</b></span></span></Link>
      <p>React components for every kind of app. Free and open source.</p>
    </div>
    <div className="site-footer-columns">
      {COLUMNS.map(({title, links}) => <nav key={title} aria-label={title}>
        <h2>{title}</h2>
        {links.map(([label, href]) => <Link key={href} variant="subtle" href={href}><span className="site-footer-link">{label}</span></Link>)}
      </nav>)}
    </div>
    <p className="site-footer-legal"><span>Version {kitPackage.version}</span><Link variant="subtle" href={`${GITHUB_URL}/blob/main/LICENSE`}><span className="site-footer-link">MIT license</span></Link></p>
  </div></footer>;
}
