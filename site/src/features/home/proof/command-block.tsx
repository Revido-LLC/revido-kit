'use client';

import {MessageCopyButton} from '@revido/kit';
import styles from './start.module.css';

export function CommandBlock({commands, label, size = 'md'}: {commands: readonly string[]; label: string; size?: 'md' | 'lg'}) {
  return <div className={styles.commands} data-size={size}>
    <pre dir="ltr"><code>{commands.map(command => <span key={command}>{command}{'\n'}</span>)}</code></pre>
    <MessageCopyButton text={commands.join('\n')} label={label} />
  </div>;
}
