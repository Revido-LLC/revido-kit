import type { ReactNode } from "react";
import { Link } from "../components/link/link";

/** Plain text with its http(s) addresses as links. Punctuation that ends the sentence stays outside the link. */
export function linkedText(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s<>]+)/gi).map((part, index) => {
    if (!/^https?:\/\//i.test(part)) return part;
    const url = part.replace(/[.,!?;:]+$/, "").replace(/\)+$/, (suffix) => {
      const opens = (part.match(/\(/g) ?? []).length;
      const closes = (part.match(/\)/g) ?? []).length;
      return suffix.slice(0, Math.max(0, suffix.length - Math.max(0, closes - opens)));
    });
    return <span key={index}><Link href={url}>{url}</Link>{part.slice(url.length)}</span>;
  });
}
