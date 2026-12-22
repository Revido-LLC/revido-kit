import {Fragment, type ReactNode} from 'react';
import {Link} from '@revido/kit';

const MARKUP = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

/**
 * Registry text is written in JSDoc, so it carries a little Markdown: code ticks, bold and web links. Everything is
 * rendered as React text nodes, never as HTML. Set `links` to false inside another link or control.
 */
export function RegistryText({children, links = true}: {children: string; links?: boolean}) {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of children.matchAll(MARKUP)) {
    const [source, code, bold, label, href] = match;
    if (match.index > end) parts.push(children.slice(end, match.index));
    if (code) parts.push(<code>{code}</code>);
    else if (bold) parts.push(<strong>{bold}</strong>);
    else parts.push(links ? <Link href={href}>{label}</Link> : label);
    end = match.index + source.length;
  }
  if (end < children.length) parts.push(children.slice(end));
  return <>{parts.map((part, index) => <Fragment key={index}>{part}</Fragment>)}</>;
}
