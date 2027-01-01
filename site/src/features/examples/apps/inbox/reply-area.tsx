'use client';

import {useState} from 'react';
import {Button, ComposerSurface, DraftStatus, RecipientFields, type RecipientFieldsValue} from '@revido/kit';
import {EditorComposer, fromMarkdown} from '@revido/kit/editor';
import {ArrowUp, X} from 'lucide-react';
import {contacts, replies, type Item} from './data';

/** A prepared answer that can be sent as it is or edited first; after that, an empty composer. */
export function ReplyArea({item, onSend}: {item: Item; onSend: (text: string) => void}) {
  const [mode, setMode] = useState<'prepared' | 'writing' | 'empty'>(replies[item.id] ? 'prepared' : 'empty');
  const text = replies[item.id] ?? '';
  const [draft, setDraft] = useState(() => ({json: fromMarkdown(text), markdown: text}));
  const [people, setPeople] = useState<RecipientFieldsValue>({to: [{name: item.name, email: item.address}], cc: item.channel === 'email' ? [contacts[3]!] : []});
  const send = (value: string) => {
    if (!value.trim()) return;
    onSend(value); setDraft({json: fromMarkdown(''), markdown: ''}); setMode('empty');
  };
  const recipients = item.channel === 'email' && mode !== 'empty' ? <RecipientFields variant="plain" isCollapsible value={people} onChange={setPeople} suggestions={contacts} /> : null;
  const status = mode === 'empty' ? null : <div className="flex min-w-0 items-center gap-2"><DraftStatus status="ready" className="flex-1" /><Button variant="quiet" size="icon-sm" aria-label="Discard the reply" onPress={() => {setDraft({json: fromMarkdown(''), markdown: ''}); setMode('empty');}}><X aria-hidden /></Button></div>;
  const header = status ? <>{status}{recipients}</> : undefined;
  if (mode === 'prepared') return <ComposerSurface elevation="raised" role="group" aria-label="Prepared reply" header={header} footer={{right: <><Button variant="ghost" onPress={() => setMode('writing')}>Edit</Button><Button onPress={() => send(text)}>Send<ArrowUp aria-hidden /></Button></>}}>{text}</ComposerSurface>;
  return <EditorComposer elevation="raised" aria-label="Reply" placeholder="Write a reply" header={header} value={draft.json} onChange={setDraft} sendAction={{onPress: () => send(draft.markdown), isDisabled: !draft.markdown.trim(), label: 'Send', showLabel: true}} />;
}
