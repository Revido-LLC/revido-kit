'use client';

import {useEffect, useState} from 'react';
import {Button, Icon} from '@revido/kit';
import {Check, Copy} from 'lucide-react';

export function CopyPrompt({text, variant = 'primary'}: {text: string; variant?: 'primary' | 'outline'}) {
  const [state, setState] = useState<'rest' | 'copied' | 'failed'>('rest');
  useEffect(() => {
    if (state === 'rest') return;
    const timer = setTimeout(() => setState('rest'), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  return <>
    <Button size="lg" variant={variant} onPress={() => {void navigator.clipboard.writeText(text).then(() => setState('copied'), () => setState('failed'));}}>
      <Icon as={state === 'copied' ? Check : Copy} tone="inherit" />{state === 'copied' ? 'Copied' : state === 'failed' ? "Couldn't copy" : 'Copy a first prompt'}
    </Button>
    <span role="status" className="sr-only">{state === 'copied' ? 'Prompt copied' : state === 'failed' ? 'The prompt could not be copied' : ''}</span>
  </>;
}
