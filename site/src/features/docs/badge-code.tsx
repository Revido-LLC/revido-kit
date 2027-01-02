'use client';

import {useState} from 'react';
import {SegmentedControl} from '@revido/kit';
import {Code} from './code';
import styles from './docs.module.css';

const BADGES = [
  {value: 'light', label: 'Light', file: 'badge.svg'},
  {value: 'dark', label: 'Dark', file: 'badge-dark.svg'},
] as const;

/** One HTML element as text, for somebody to copy. */
function tag(name: string, attributes: Record<string, string | number>, content?: string) {
  const open = [name, ...Object.entries(attributes).map(([key, value]) => `${key}="${value}"`)].join(' ');
  return content === undefined ? `<${open} />` : `<${open}>${content}</${name}>`;
}

export function BadgeCode() {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const {file} = BADGES.find(({value}) => value === mode)!;
  const image = `https://kit.revido.co/${file}`;
  return <>
    <div className={styles.badges}>
      <SegmentedControl aria-label="Badge" value={mode} onChange={setMode} options={BADGES} />
      <img src={`/${file}`} alt={`Built with Revido Kit (${mode})`} width={166} height={30} />
    </div>
    <Code label="badge as Markdown" file="README.md" lang="md" wrap>{`[![Built with Revido Kit](${image})](https://kit.revido.co)`}</Code>
    <Code label="badge as HTML" file="HTML, for a footer" lang="html" wrap>{tag('a', {href: 'https://kit.revido.co'}, tag('img', {src: image, alt: 'Built with Revido Kit', width: 166, height: 30}))}</Code>
  </>;
}
