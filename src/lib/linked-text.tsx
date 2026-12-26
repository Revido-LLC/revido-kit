import type { ReactNode } from "react";
import { Link } from "../components/link/link";

/** Where a link in a text ends: a full stop after it, or a bracket around it, is not part of it. */
function linkLength(part: string): number {
  let end = part.length;
  while (".,!?;:".includes(part[end - 1]!)) end--;
  let extra = part.split(")").length - part.split("(").length;
  for (; extra > 0 && part[end - 1] === ")"; extra--) end--;
  return end;
}

/** Plain text with its http(s) addresses as links. Punctuation that ends the sentence stays outside the link. */
export function linkedText(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s<>]+)/gi).map((part, index) => {
    if (!/^https?:\/\//i.test(part)) return part;
    const url = part.slice(0, linkLength(part));
    return <span key={index}><Link href={url}>{url}</Link>{part.slice(url.length)}</span>;
  });
}
