'use client';

import {useMemo, useState} from 'react';
import {Select, Tab, TabList, TabPanel, Tabs} from '@revido/kit';
import {useScrollRegion} from '../catalog/scroll-region';
import {CopyButton} from '../playground/copy-button';
import type {AppFile} from './app-files';
import {highlight} from './highlight';
import styles from '../../app/examples/examples.module.css';

function Code({file}: {file: AppFile}) {
  const region = useScrollRegion<HTMLPreElement>(`Code of ${file.path}`, file.code);
  const tokens = useMemo(() => highlight(file.code), [file.code]);
  return <pre {...region} key={file.path} className={styles.code} dir="ltr"><code>{tokens.map(({kind, text}, index) => kind === 'plain' ? text : <span key={index} data-token={kind}>{text}</span>)}</code></pre>;
}

/** All files of an example, to read one by one or to take along at once. */
export function ExampleCode({files, prompt}: {files: readonly AppFile[]; /** The task for a coding agent, without the files. */ prompt: string}) {
  const [path, setPath] = useState(files[0]!.path);
  const file = files.find(item => item.path === path)!;
  const all = () => files.map(item => `// ${item.path}\n${item.code}`).join('\n\n');
  const names = files.map(item => ({id: item.path, label: item.path.split('/').at(-1)!}));
  return <section aria-labelledby="code-title" className={styles.codeSection}>
    <header>
      <div><h2 id="code-title">The code</h2><p>{files.length} files, {files.reduce((sum, item) => sum + item.code.split('\n').length, 0)} lines. Everything you see is in here.</p></div>
      <div className={styles.copies}>
        <CopyButton variant="primary" label="Copy all files" done="Copied all files" text={all} />
        <CopyButton label="Copy for your agent" done="Copied for your agent" text={() => `${prompt}\n\n${files.map(item => `File ${item.path}:\n\`\`\`tsx\n${item.code}\n\`\`\``).join('\n\n')}`} />
      </div>
    </header>
    <div className={styles.fileSelect}><Select size="lg" aria-label="File" items={names} selectedKey={path} onSelectionChange={key => setPath(String(key))} /><CopyButton label="Copy file" done="Copied" text={() => file.code} /></div>
    <Tabs selectedKey={path} onSelectionChange={key => setPath(String(key))}>
      <div className={styles.fileTabs}><TabList aria-label="Files">{names.map(({id, label}) => <Tab key={id} id={id}>{label}</Tab>)}</TabList><CopyButton label="Copy file" done="Copied" text={() => file.code} /></div>
      {files.map(item => <TabPanel key={item.path} id={item.path}><Code file={item} /></TabPanel>)}
    </Tabs>
  </section>;
}
