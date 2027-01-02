'use client';

import {useEffect, useState} from 'react';
import {Avatar, Button, Card, CardTitle, ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup, ChatThread, Icon, Input, TypingIndicator} from '@revido/kit';
import {ArrowUp, PencilLine} from 'lucide-react';

interface Message {id: string; out?: boolean; time: string; text: string}
const START: Message[] = [
  {id: 'm1', time: '10:38', text: 'Hi, I ordered the peonies for my mother this morning.'},
  {id: 'm2', out: true, time: '10:40', text: 'Hi Maya, what a lovely choice. How can I help?'},
  {id: 'm3', time: '10:42', text: 'She is at my sister’s place this week. Can I still change the address? It’s Rue des Lilas 12.'},
];
const PREPARED = 'Of course. I changed it to Rue des Lilas 12. Your peonies arrive tomorrow between 09:00 and 11:00.';
const ANSWER = 'Perfect, thank you so much.';

export default function Chat() {
  const [messages, setMessages] = useState(START);
  const [hasPrepared, setPrepared] = useState(true);
  const [draft, setDraft] = useState('');
  const [isTyping, setTyping] = useState(false);
  useEffect(() => {
    if (!isTyping) return;
    const timer = setTimeout(() => {
      setMessages(all => [...all, {id: 'answer', time: '10:45', text: ANSWER}]);
      setTyping(false);
    }, 1600);
    return () => clearTimeout(timer);
  }, [isTyping]);
  function send(text: string) {
    if (!text.trim()) return;
    if (messages.length === START.length) setTyping(true);
    setMessages(all => [...all, {id: `s${all.length}`, out: true, time: '10:44', text: text.trim()}]);
    setPrepared(false);
    setDraft('');
  }
  return <Card className="h-full min-h-0 overflow-hidden">
    <div className="flex items-center gap-3 border-b border-border-subtle p-4">
      <Avatar name="Maya Fontaine" size="lg" isDecorative />
      <div className="flex min-w-0 flex-col gap-1"><CardTitle><h3>Maya Fontaine</h3></CardTitle><span className="text-xs text-foreground-secondary">Order 20418, peonies</span></div>
    </div>
    <ChatThread variant="direct" aria-label="Conversation with Maya Fontaine" messageIds={messages.map(({id}) => id)} className="min-h-0 flex-1">
      <ChatDaySeparator>Today</ChatDaySeparator>
      {messages.map(message => <ChatMessageGroup key={message.id} direction={message.out ? 'out' : 'in'} sender={message.out ? 'You' : 'Maya Fontaine'}>
        <ChatBubble messageId={message.id} sender={message.out ? 'You' : 'Maya Fontaine'} direction={message.out ? 'out' : 'in'} time={message.time} text={message.text} status={message.out ? 'read' : undefined} />
      </ChatMessageGroup>)}
      {hasPrepared && <ChatBubble messageId="prepared" sender="You" direction="out" status="draft" header={<span className="flex items-center gap-1"><Icon as={PencilLine} size="sm" />Reply ready</span>} draftLabel="written by your assistant" text={PREPARED}
        footer={<><Button variant="outline" size="sm" onPress={() => {setDraft(PREPARED); setPrepared(false);}}>Edit</Button><Button size="sm" onPress={() => send(PREPARED)}>Send</Button></>} />}
      {isTyping && <TypingIndicator />}
    </ChatThread>
    <ChatComposerShell
      editor={<Input hasTouchArea aria-label="Message" placeholder="Write a message…" value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => {if (event.key === 'Enter') send(draft);}} />}
      trailing={<Button size="icon" aria-label="Send message" disabled={!draft.trim()} onPress={() => send(draft)}><Icon as={ArrowUp} /></Button>}
    />
  </Card>;
}
