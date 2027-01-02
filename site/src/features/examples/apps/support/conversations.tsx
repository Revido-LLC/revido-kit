'use client';

import {useState} from 'react';
import {
  Avatar, Badge, Button, ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup, ChatThread, ConversationRow, EmptyState, Icon, Input, ListView, Menu, MenuItem, MenuTrigger, SearchField,
  SegmentedControl, SidebarTrigger, StatGroup, Status, ThreadHeader, Timeline, SectionHeading, Amount, Card,
} from '@revido/kit';
import {ArrowUp, MessageSquareText, PartyPopper, PencilLine} from 'lucide-react';
import {NOW, SAVED, ZONE, orderStatuses, totalOf, type Order, type Talk} from './data';

interface Props {talks: readonly Talk[]; orders: readonly Order[]; openId: string | null; onOpen: (id: string | null) => void; onSend: (id: string, text: string) => void; onClose: (id: string, closed: boolean) => void; onOrder: (id: string) => void}

/** List, conversation and customer. A phone shows the list first, then the conversation. */
export function Conversations({talks, orders, openId, onOpen, onSend, onClose, onOrder}: Props) {
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState<'open' | 'closed'>('open');
  const shown = talks.filter(talk => Boolean(talk.closed) === (closed === 'closed') && `${talk.name} ${talk.messages.map(({text}) => text).join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()));
  const talk = talks.find(({id}) => id === openId) ?? shown[0];
  const order = orders.find(({id}) => id === talk?.order);
  return <div className="flex min-h-0 min-w-0 flex-1">
    <section aria-label="Conversations" className={`${openId ? 'hidden' : 'flex'} min-h-0 w-full shrink-0 flex-col gap-3 border-border-subtle p-3 md:flex md:w-(--size-step-72) md:border-e xl:w-(--size-step-80)`}>
      <div className="flex items-center gap-2"><SidebarTrigger /><SectionHeading level={1} size="lg" title="Conversations" className="flex-1" /></div>
      <SearchField aria-label="Search conversations" placeholder="Name or word" value={query} onChange={setQuery} />
      <SegmentedControl aria-label="Conversations to show" size="sm" value={closed} onChange={setClosed} options={[{value: 'open', label: 'Open'}, {value: 'closed', label: 'Closed'}]} />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <ListView aria-label="Conversations" selectionMode="single" selectedKeys={talk ? [talk.id] : []} onAction={key => onOpen(String(key))} onSelectionChange={keys => {const [key] = [...keys as Set<string>]; onOpen(key ?? talk?.id ?? null);}}
          renderEmptyState={() => <EmptyState headingLevel={2} density="compact" icon={PartyPopper} title={query ? 'Nothing found' : closed === 'open' ? 'Everybody has an answer' : 'Nothing closed yet'} />}>
          {shown.map(item => {
            const last = item.messages.at(-1)!;
            return <ConversationRow key={item.id} id={item.id} textValue={item.name} leading={<Avatar size="xl" name={item.name} />} title={item.name} time={item.time} preview={`${last.out ? 'You: ' : ''}${last.text}`} isUnread={item.unread}
              labels={item.label ? <Badge size="sm" tone={item.label === 'Damaged' ? 'danger' : 'primary'}>{item.label}</Badge> : undefined} />;
          })}
        </ListView>
      </div>
    </section>
    {talk ? <Conversation key={talk.id} talk={talk} isOpen={openId !== null} onBack={() => onOpen(null)} onSend={text => onSend(talk.id, text)} onClose={() => onClose(talk.id, !talk.closed)} />
      : <div className="hidden flex-1 place-items-center md:grid"><EmptyState headingLevel={2} icon={PartyPopper} title="Nothing to answer" /></div>}
    {talk && <aside aria-label="Customer" className="hidden w-(--size-step-72) shrink-0 flex-col gap-6 overflow-y-auto border-s border-border-subtle p-4 xl:flex">
      <StatGroup aria-label="Customer" items={[{label: 'Orders', value: talk.orders}, {label: 'Spent', value: talk.spent}]} />
      {order && <section className="flex flex-col gap-3">
        <SectionHeading size="sm" title={`Order ${order.id}`} actions={<Status of={orderStatuses} value={order.status} variant="badge" size="sm" />} />
        <Card padding="md"><div className="flex flex-col gap-3">
          {order.items.map(item => <div key={item.name} className="flex justify-between gap-3"><span>{item.count} {item.name}</span><Amount value={item.count * item.price} format={{style: 'currency', currency: 'EUR'}} /></div>)}
          <div className="flex justify-between gap-3 border-t border-border-subtle pt-3 font-semibold"><span>Total</span><Amount value={totalOf(order)} format={{style: 'currency', currency: 'EUR'}} /></div>
          <Button variant="outline" size="sm" onPress={() => onOrder(order.id)}>Open order</Button>
        </div></Card>
      </section>}
      <section className="flex flex-col gap-3"><SectionHeading size="sm" title="What happened" />
        <Timeline items={[{id: 'pack', createdAt: '2026-10-14T10:20:00+02:00', action: 'Packing started'}, {id: 'pick', createdAt: '2026-10-14T09:30:00+02:00', action: 'Flowers picked'}, {id: 'order', createdAt: '2026-10-14T08:12:00+02:00', action: 'Order placed'}]} now={NOW} timeZone={ZONE} />
      </section>
    </aside>}
  </div>;
}

function Conversation({talk, isOpen, onBack, onSend, onClose}: {talk: Talk; isOpen: boolean; onBack: () => void; onSend: (text: string) => void; onClose: () => void}) {
  const [text, setText] = useState('');
  const [drafted, setDrafted] = useState(talk.draft !== '' && !talk.messages.at(-1)?.out);
  const send = (value: string) => {
    if (!value.trim()) return;
    onSend(value.trim()); setText(''); setDrafted(false);
  };
  return <section aria-label={`Conversation with ${talk.name}`} className={`${isOpen ? 'flex' : 'hidden'} min-h-0 min-w-0 flex-1 flex-col md:flex`}>
    <ThreadHeader headingLevel={2} leading={<Avatar name={talk.name} size="xl" isDecorative />} title={talk.name} description={`Customer since ${talk.since}`}
      {...(isOpen ? {onBack, backLabel: 'Back to all conversations', backUntil: 'md' as const} : {})} actions={<Button variant="outline" size="sm" onPress={onClose}>{talk.closed ? 'Open again' : 'Close'}</Button>} />
    <ChatThread variant="direct" aria-label={`Messages with ${talk.name}`} messageIds={talk.messages.map(({id}) => id)} className="min-h-0 flex-1">
      <ChatDaySeparator>Today</ChatDaySeparator>
      {talk.messages.map(message => {
        const sender = message.out ? 'You' : talk.name;
        return <ChatMessageGroup key={message.id} direction={message.out ? 'out' : 'in'} sender={sender}><ChatBubble messageId={message.id} sender={sender} direction={message.out ? 'out' : 'in'} time={message.time} text={message.text} status={message.out ? 'read' : undefined} /></ChatMessageGroup>;
      })}
      {drafted && <ChatBubble messageId={`${talk.id}-draft`} sender="You" direction="out" status="draft" draftLabel="written by your assistant" text={talk.draft} header={<span className="flex items-center gap-1"><Icon as={PencilLine} size="sm" />Reply ready</span>}
        footer={<><Button variant="outline" size="sm" onPress={() => {setText(talk.draft); setDrafted(false);}}>Edit</Button><Button size="sm" onPress={() => send(talk.draft)}>Send</Button></>} />}
    </ChatThread>
    <ChatComposerShell
      leading={<MenuTrigger><Button variant="ghost" size="icon" aria-label="Saved replies"><Icon as={MessageSquareText} /></Button><Menu aria-label="Saved replies" onAction={key => setText(SAVED[Number(key)]!)}>{SAVED.map((reply, index) => <MenuItem key={reply} id={String(index)}>{reply}</MenuItem>)}</Menu></MenuTrigger>}
      editor={<Input hasTouchArea aria-label="Message" placeholder="Write a message…" value={text} onChange={event => setText(event.target.value)} onKeyDown={event => {if (event.key === 'Enter') send(text);}} />}
      trailing={<Button size="icon" aria-label="Send message" disabled={!text.trim()} onPress={() => send(text)}><Icon as={ArrowUp} /></Button>} />
  </section>;
}
