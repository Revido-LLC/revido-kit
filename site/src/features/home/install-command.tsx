'use client';

import {useEffect, useState} from 'react';
import {Button, Icon} from '@revido/kit';
import {Check, Copy} from 'lucide-react';
import styles from './install-command.module.css';

/** One or more commands under each other, copied as a whole. */
export function InstallCommand({commands, label}: {commands: readonly string[]; label?: string}) {
  const [copied, setCopied] = useState(false);
  const text = commands.join('\n');
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  return <div className={styles.command} data-lines={commands.length > 1 || undefined}>
    <pre dir="ltr"><code>{commands.map(command => <span key={command}>{command}{'\n'}</span>)}</code></pre>
    <Button variant="ghost" size="icon-sm" aria-label={copied ? 'Copied' : label ?? `Copy ${text}`} onPress={() => {void navigator.clipboard.writeText(text).then(() => setCopied(true), () => {});}}><Icon as={copied ? Check : Copy} size="sm" /></Button>
  </div>;
}
