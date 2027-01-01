'use client';

import {useState} from 'react';
import {Button} from '@revido/kit';

/** Copies a text and says so. Where a page may not use the clipboard, it shows the text to copy by hand. */
export function CopyButton({text, label, done, variant = 'outline', size, className}: {text: () => string; label: string; done: string; variant?: 'outline' | 'primary'; size?: 'lg'; className?: string}) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async () => {
    const now = text();
    try {
      await navigator.clipboard.writeText(now);
      setCopied(now);
    } catch {
      // eslint-disable-next-line revido-kit/no-own-part -- the last resort without a clipboard: the browser's own box holds the text ready to copy
      window.prompt(label, now);
    }
  };
  // Another theme is another text, so the button offers itself again.
  const isDone = copied !== null && copied === text();
  return <Button variant={variant} size={size} className={className} onPress={copy}><span aria-live="polite">{isDone ? done : label}</span></Button>;
}
