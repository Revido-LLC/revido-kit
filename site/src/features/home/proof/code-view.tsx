import type {ReactNode} from 'react';
import {highlight} from './highlight';
import styles from './code-view.module.css';

export interface CodeMark {line: number; look: 'wrong' | 'upgrade' | 'agent'; /** Read out before the line. */ label: string; note?: ReactNode}

/** Code that is easy to read: real line numbers, long lines that wrap under themselves, and notes right below the line they are about. */
export function CodeView({code, file, from = 1, marks}: {code: string; file: string; from?: number; marks: CodeMark[]}) {
  const lines = code.trimEnd().split('\n');
  return <figure className={styles.view}>
    <figcaption>{file}</figcaption>
    <div className={styles.lines}>{lines.slice(from - 1).map((line, index) => {
      const number = from + index;
      const mark = marks.find(each => each.line === number);
      const indent = line.length - line.trimStart().length;
      return <div key={number} className={styles.row} data-look={mark?.look}>
        <span className={styles.count} aria-hidden="true">{number}</span>
        <code style={{paddingInlineStart: `calc(${indent}ch + 2ch)`}}>{mark ? <span className="sr-only">{mark.label}: </span> : null}{highlight(line.trimStart()).map(({kind, text}, at) => <span key={at} data-kind={kind}>{text}</span>)}</code>
        {mark?.note ? <div className={styles.note}>{mark.note}</div> : null}
      </div>;
    })}</div>
  </figure>;
}

/** Text of a tool, where `code` stands between backticks. */
export function ToolText({children}: {children: string}) {
  return <>{children.split('`').map((part, index) => index % 2 ? <code key={index}>{part}</code> : part)}</>;
}
