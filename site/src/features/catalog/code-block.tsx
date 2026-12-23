'use client';
import {useScrollRegion} from './scroll-region';

/** A code sample that a keyboard can scroll when it is wider than its panel. */
export function CodeBlock({children, label = 'Code sample'}: {children: string; label?: string}) {
  const region = useScrollRegion<HTMLPreElement>(label, children);
  return <pre {...region} className="code-block"><code>{children}</code></pre>;
}
