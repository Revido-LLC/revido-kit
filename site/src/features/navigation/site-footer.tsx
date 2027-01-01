import {Link, PageInset} from '@revido/kit';
import {RevidoMark} from '../brand/revido-mark';

const COLUMNS = [
  {title: 'Use the Kit', links: [['Docs', '/docs'], ['Components', '/components'], ['Examples', '/examples'], ['Page builder', '/build']]},
  {title: 'Make it yours', links: [['Colors', '/colors'], ['Theme editor', '/playground']]},
  {title: 'For coding agents', links: [['Agent guide', '/docs#coding-agents'], ['llms.txt', '/llms.txt'], ['registry.json', '/registry.json']]},
  {title: 'Project', links: [['GitHub', 'https://github.com/Revido-LLC/revido-kit'], ['npm', 'https://www.npmjs.com/package/@revido/kit'], ['Meet Revido', 'https://revido.co']]},
] as const;

export function SiteFooter() {
  return <footer className="site-footer"><PageInset className="site-footer-inner"><div className="site-footer-columns">
    <div>
      <Link variant="subtle" underline={false} href="/" className="brand"><RevidoMark size={24} className="brand-mark" tone="brand" /><span>Revido <b>Kit</b></span></Link>
      <p>React components for every kind of app. Free and open source, under the MIT license.</p>
    </div>
    {COLUMNS.map(({title, links}) => <nav key={title} aria-label={title}>
      <h2>{title}</h2>
      {links.map(([label, href]) => <Link key={href} variant="subtle" href={href}>{label}</Link>)}
    </nav>)}
  </div></PageInset></footer>;
}
