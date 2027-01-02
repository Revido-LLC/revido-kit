'use client';

import type {ReactNode} from 'react';
import {MessageCopyButton} from '@revido/kit';
import {useScrollRegion} from '../catalog/scroll-region';
import {highlight, type Language} from './highlight';
import styles from './code.module.css';

interface CodeProps {
  children: string;
  /** What the sample is, for the copy button and for people who cannot see where it stands: "theme script". */
  label: string;
  lang: Language;
  /** The file the sample belongs in. */
  file?: string;
  /** In place of a file name, such as the choice of package manager. */
  head?: ReactNode;
  /** Line numbers that are new in a file somebody already has. */
  added?: readonly number[];
  /** Long samples scroll inside their block. */
  tall?: boolean;
  /** Breaks long lines, for text that people read rather than type. */
  wrap?: boolean;
}

/** A code sample: where it goes, the code in color, and one press to copy all of it. */
export function Code({children, label, lang, file, head, added, tall, wrap}: CodeProps) {
  const region = useScrollRegion<HTMLPreElement>(label, children);
  return <figure className={styles.code} data-lang={lang} aria-label={label}>
    <figcaption className={styles.head}>
      {head ?? <span className={styles.file}>{file ?? label}</span>}
      <MessageCopyButton text={children} label={`Copy ${label}`} />
    </figcaption>
    <pre {...region} className={styles.pre} data-tall={tall || undefined} data-wrap={wrap || undefined} dir="ltr"><code>{highlight(children, lang).map((line, index) =>
      <span key={index} className={styles.line} data-added={added?.includes(index + 1) || undefined}>
        {line.map((token, at) => token.kind ? <span key={at} data-token={token.kind}>{token.text}</span> : token.text)}{'\n'}
      </span>)}</code></pre>
  </figure>;
}
