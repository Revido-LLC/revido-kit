import {Fragment, type ReactNode} from 'react';
import {Link} from '@revido/kit';

const MARKUP = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|\{@link ([\w.]+)\}|(?<![\w<@/])([A-Z][a-z]+(?:[A-Z][a-z]+)+)\b|(?<=\b(?:use|Use|a|an|the|or|and|with|in) )([A-Z][a-z]{2,})\b/g;

/**
 * Registry text is written in JSDoc, so it carries a little Markdown: code ticks, bold and web links. Everything is
 * rendered as React text nodes, never as HTML. Set `links` to false inside another link or control. With `pathOf`, the
 * name of another component becomes a link to its page.
 */
export function RegistryText({children, links = true, pathOf}: {children: string; links?: boolean; pathOf?: (name: string) => string | undefined}) {
  const component = (name: string, otherwise: ReactNode) => {
    const path = links ? pathOf?.(name) : undefined;
    return path ? <Link href={path}>{name}</Link> : otherwise;
  };
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of children.matchAll(MARKUP)) {
    const [source, code, bold, label, href, reference, compound, single] = match;
    if (match.index > end) parts.push(children.slice(end, match.index));
    if (code) parts.push(component(code, <code>{code}</code>));
    else if (reference) parts.push(component(reference, <code>{reference}</code>));
    else if (compound ?? single) parts.push(component((compound ?? single)!, source));
    else if (bold) parts.push(<strong>{bold}</strong>);
    else parts.push(links ? <Link href={href}>{label}</Link> : label);
    end = match.index + source.length;
  }
  if (end < children.length) parts.push(children.slice(end));
  return <>{parts.map((part, index) => <Fragment key={index}>{part}</Fragment>)}</>;
}
