'use client';
import {useEffect, useState} from 'react';
import {Button, Icon} from '@revido/kit';
import {Check, Copy} from 'lucide-react';
import {highlight} from './highlight';
import {useScrollRegion} from './scroll-region';

/** A code sample in color that a keyboard can scroll when it is wider than its panel. */
export function CodeBlock({children, label = 'Code sample'}: {children: string; label?: string}) {
  const region = useScrollRegion<HTMLPreElement>(label, children);
  return <pre {...region} className="code-block" dir="ltr"><code>{highlight(children).map((token, index) => token.kind === 'plain' ? token.text : <span key={index} data-token={token.kind}>{token.text}</span>)}</code></pre>;
}

/** Copies a code sample, and says so on the button for a moment. */
export function CopyCode({code, label = 'Copy code'}: {code: string; label?: string}) {
  const [state, setState] = useState<'idle' | 'copied' | 'blocked'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 1800);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = () => { void navigator.clipboard.writeText(code).then(() => setState('copied'), () => setState('blocked')); };
  return <Button variant="ghost" size="sm" onPress={copy}>
    <Icon as={state === 'copied' ? Check : Copy} />
    <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'blocked' ? 'Copying is blocked' : label}</span>
  </Button>;
}
