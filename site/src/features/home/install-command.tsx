'use client';

import {useEffect, useState} from 'react';
import {Button, Icon} from '@revido/kit';
import {Check, Copy} from 'lucide-react';
import styles from './install-command.module.css';

export function InstallCommand({command}: {command: string}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  return <div className={styles.command}>
    <code>{command}</code>
    <Button variant="ghost" size="icon-sm" aria-label={copied ? 'Copied' : `Copy ${command}`} onPress={() => {void navigator.clipboard.writeText(command).then(() => setCopied(true), () => {});}}><Icon as={copied ? Check : Copy} size="sm" /></Button>
  </div>;
}
