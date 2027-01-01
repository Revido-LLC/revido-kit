'use client';

import {useState} from 'react';
import {
  Avatar, Button, ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup, ChatThread, ConversationRow, Icon, Input, ListView, SearchField,
  SectionHeading, StatGroup, Status, Timeline, defineStatuses,
} from '@revido/kit';
import {ArrowUp, Flower2, PencilLine} from 'lucide-react';
import {AppLogo} from './app-logo';

const NOW = new Date('2026-10-14T10:45:00+02:00');

const TOPICS = defineStatuses({Delivery: {label: 'Delivery', tone: 'primary'}, Damaged: {label: 'Damaged', tone: 'danger'}, Wedding: {label: 'Wedding', tone: 'primary'}});

interface Message {id: string; out?: boolean; time: string; text: string}
interface Talk {id: string; name: string; time: string; about: string; draft: string; messages: Message[]; orders: number; spent: string; since: string; unread?: boolean; label?: string}
const TALKS: Talk[] = [
  {id: 'maya', name: 'Maya Fontaine', time: '10:42', about: 'Can I still change the address?', orders: 7, spent: '€412', since: '2024', unread: true, label: 'Delivery',
    draft: 'Of course. I changed it to Rue des Lilas 12. Your peonies arrive tomorrow between 09:00 and 11:00.',
    messages: [{id: 'm1', time: '10:38', text: 'Hi, I ordered the peonies for my mother this morning.'}, {id: 'm2', time: '10:39', text: 'Order 20418'}, {id: 'm3', out: true, time: '10:40', text: 'Hi Maya, what a lovely choice. How can I help?'}, {id: 'm4', time: '10:42', text: 'She is at my sister’s place this week. Can I still change the address? It’s Rue des Lilas 12.'}]},
  {id: 'jonas', name: 'Jonas Berg', time: '10:15', about: 'The vase arrived with a crack', orders: 2, spent: '€138', since: '2026', unread: true, label: 'Damaged',
    draft: 'I’m sorry about that, Jonas. A new vase leaves our studio today. You can keep the other one.',
    messages: [{id: 'j1', time: '10:12', text: 'Good morning. The flowers are beautiful, thank you.'}, {id: 'j2', time: '10:15', text: 'But the vase arrived with a crack near the bottom.'}]},
  {id: 'aiko', name: 'Aiko Tan', time: '09:50', about: 'You: See you on Saturday.', orders: 12, spent: '€1,036', since: '2023',
    draft: 'You’re welcome, Aiko.',
    messages: [{id: 'a1', time: '09:41', text: 'Is the workshop on Saturday still on?'}, {id: 'a2', out: true, time: '09:50', text: 'Yes, it starts at 14:00. Bring an apron if you have one. See you on Saturday.'}]},
  {id: 'theo', name: 'Theo Marsh', time: 'Yesterday', about: 'Flowers for 40 tables', orders: 1, spent: '€2,480', since: '2026', label: 'Wedding',
    draft: 'Here is the offer for 40 tables, with two kinds of roses. Shall we call on Thursday?',
    messages: [{id: 't1', time: '16:20', text: 'We’re getting married in June and need flowers for 40 tables.'}]},
];

export function SupportApp() {
  const [openId, setOpenId] = useState('maya');
  const [sent, setSent] = useState<Record<string, Message[]>>({});
  const [used, setUsed] = useState<readonly string[]>([]);
  const [draft, setDraft] = useState('');
  const talk = TALKS.find(({id}) => id === openId)!;
  const messages = [...talk.messages, ...(sent[openId] ?? [])];
  const drafted = !used.includes(openId);
  function send(text: string) {
    if (!text.trim()) return;
    setSent(all => ({...all, [openId]: [...(all[openId] ?? []), {id: `${openId}-${(all[openId]?.length ?? 0) + 1}`, out: true, time: '10:44', text}]}));
    setUsed(all => [...all, openId]);
    setDraft('');
  }
  return <div className="flex min-w-0 flex-1 bg-background text-foreground">
    <div className="hidden w-(--size-step-80) shrink-0 flex-col gap-3 border-e border-border-subtle bg-sidebar p-3 md:flex">
      <div className="flex items-center gap-2 px-1 py-1"><AppLogo icon={Flower2} name="Petal & Stem" /></div>
      <SearchField aria-label="Search conversations" placeholder="Search" />
      <ListView aria-label="Conversations" selectedKeys={[openId]} disallowEmptySelection selectionMode="single" onSelectionChange={keys => {const [key] = [...keys as Set<string>]; if (key) {setOpenId(key); setDraft('');}}}>
        {TALKS.map(item => <ConversationRow key={item.id} id={item.id} leading={<Avatar size="xl" name={item.name} />} title={item.name} time={item.time} preview={item.about}
          labels={item.label ? <Status size="sm" of={TOPICS} value={item.label} /> : undefined} isUnread={item.unread && !used.includes(item.id)} />)}
      </ListView>
    </div>
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
        <Avatar name={talk.name} size="lg" />
        <SectionHeading className="flex-1" level={2} title={talk.name} description={`Customer since ${talk.since}`} />
        <Button variant="outline" size="sm">Close</Button>
      </div>
      <ChatThread key={openId} variant="direct" aria-label={`Conversation with ${talk.name}`} messageIds={messages.map(({id}) => id)} className="min-h-0 flex-1">
        <ChatDaySeparator>Today</ChatDaySeparator>
        {messages.map(message => <ChatMessageGroup key={message.id} direction={message.out ? 'out' : 'in'} sender={message.out ? 'You' : talk.name}>
          <ChatBubble messageId={message.id} sender={message.out ? 'You' : talk.name} direction={message.out ? 'out' : 'in'} time={message.time} text={message.text} status={message.out ? 'read' : undefined} />
        </ChatMessageGroup>)}
        {drafted && <ChatBubble messageId={`${openId}-draft`} sender="You" direction="out" status="draft" header={<span className="flex items-center gap-1"><Icon as={PencilLine} size="sm" />Reply ready</span>} draftLabel="written by your assistant" text={talk.draft}
          footer={<><Button variant="outline" size="sm" onPress={() => {setDraft(talk.draft); setUsed(all => [...all, openId]);}}>Edit</Button><Button size="sm" onPress={() => send(talk.draft)}>Send</Button></>} />}
      </ChatThread>
      <ChatComposerShell
        editor={<Input hasTouchArea aria-label="Message" placeholder="Write a message…" value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => {if (event.key === 'Enter') send(draft);}} />}
        trailing={<Button size="icon" aria-label="Send message" disabled={!draft.trim()} onPress={() => send(draft)}><Icon as={ArrowUp} /></Button>}
      />
    </div>
    <div className="hidden w-(--size-step-72) shrink-0 flex-col gap-5 border-s border-border-subtle p-4 xl:flex">
      <StatGroup aria-label="Customer" items={[{label: 'Orders', value: talk.orders}, {label: 'Spent', value: talk.spent}]} />
      <Timeline items={[{id: 'pack', createdAt: '2026-10-14T10:20:00+02:00', action: 'Packing started'}, {id: 'pick', createdAt: '2026-10-14T09:30:00+02:00', action: 'Flowers picked'}, {id: 'order', createdAt: '2026-10-14T08:12:00+02:00', action: 'Order placed'}]} now={NOW} timeZone="Europe/Amsterdam" />
    </div>
  </div>;
}
