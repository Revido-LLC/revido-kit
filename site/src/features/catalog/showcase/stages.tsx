'use client';
import {useRef} from 'react';
import {
  Amount, AttachmentList, Button, Card, ChatBubble, ChatComposerShell, ChatReplyPreview, ChatSystemNotice, ChatThread, ChatUnreadDivider, CheckboxIndicator, Conversation, ConversationOutlineButton, ConversationOutlineMenu, DateText, KitProvider, Message, MessageCopyButton,
  MessageMark, PageCount, PageBar, PageHeader, PageProvider, Reveal, ReviewRow, ReviewSummaryButton, ReviewValues, Slot, StatGroup, Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow, Textarea,
} from '@revido/kit';
import type {Showcase} from './index';

const nothing = () => {};
const ANSWER = 'Two orders are late: 48213 and 48220.';
const check = 'flex size-8 items-center justify-center rounded-control bg-primary text-primary-foreground';

const QUESTIONS = [{targetId: 'stage-late', label: 'How many orders are late?'}, {targetId: 'stage-friday', label: 'Can we move both to Friday?'}];
const turns = [
  <Message key="1" id="stage-late" from="user">How many orders are late?</Message>,
  <Message key="2" from="assistant" author="Assistant">Two: 48213 and 48220.</Message>,
  <Message key="3" id="stage-friday" from="user">Can we move both to Friday?</Message>,
  <Message key="4" from="assistant" author="Assistant">Yes, the courier has room.</Message>,
];

function Outline({at}: {at: 'side' | 'button' | 'menu'}) {
  const log = useRef<HTMLDivElement>(null);
  if (at === 'menu') return <div className="w-full rounded-card border border-border-subtle bg-background"><div ref={log} /><PageProvider><PageBar headingLevel={4} crumbs={[{label: 'Late orders'}]} /><PageHeader title="Late orders" overflowMenuLeading={<ConversationOutlineMenu items={QUESTIONS} scrollContainer={log} />} overflowActions={[{label: 'Export'}]} /></PageProvider></div>;
  return <div className={`flex w-full flex-col ${at === 'button' ? 'h-96' : 'h-80'}`}>
    {at === 'button' ? <div className="flex justify-end"><ConversationOutlineButton items={QUESTIONS} scrollContainer={log} /></div> : null}
    <Conversation logRef={log} stickToBottom={false} outline={at === 'side' ? QUESTIONS : undefined}>{turns}</Conversation>
  </div>;
}

/** What the code in site-stages.ts draws. */
export const stages: Showcase = {
  'chat-system-notice': () => <ChatThread messageIds={['1', '2']}>
    <ChatBubble messageId="1" sender="Hanna Vos" direction="in" time="17:55" text="Can Leo help with the order?" />
    <ChatSystemNotice>Leo Brandt joined the chat</ChatSystemNotice>
    <ChatBubble messageId="2" sender="Leo Brandt" direction="in" time="17:58" text="Yes, I have it here." />
  </ChatThread>,
  'chat-unread-divider': () => <ChatThread messageIds={['1', '2']}>
    <ChatBubble messageId="1" sender="You" direction="out" time="17:57" text="It arrives today." status="read" />
    <ChatUnreadDivider count={1}>1 new message</ChatUnreadDivider>
    <ChatBubble messageId="2" sender="Hanna Vos" direction="in" time="17:58" text="Lovely, thank you." />
  </ChatThread>,
  'message-copy-button': () => <div className="flex items-center gap-2"><p>{ANSWER}</p><MessageCopyButton text={ANSWER} /></div>,
  'message-mark': () => <Message from="assistant" author="Assistant" avatar={<MessageMark tone="brand" />}>{ANSWER}</Message>,
  'table-footer': () => <Table>
    <TableHeader><TableRow><TableHead>Flower</TableHead><TableHead align="end">Stems</TableHead></TableRow></TableHeader>
    <TableBody>
      <TableRow><TableCell>White tulips</TableCell><TableCell align="end">480</TableCell></TableRow>
      <TableRow><TableCell>Winter roses</TableCell><TableCell align="end">160</TableCell></TableRow>
    </TableBody>
    <TableFooter><TableRow><TableCell>Total</TableCell><TableCell align="end">640</TableCell></TableRow></TableFooter>
  </Table>,
  'page-count': () => <div className="flex items-center gap-2"><span className="font-medium">Clients</span><PageCount title="Clients" count={18} /></div>,
  'stat-group': () => <StatGroup aria-label="Order 48213" items={[{label: 'Stems', value: 480}, {label: 'Boxes', value: 12}, {label: 'Weight', value: '38 kg'}]} />,
  'conversation-outline': () => <Outline at="side" />,
  'conversation-outline-button': () => <Outline at="button" />,
  'conversation-outline-menu': () => <Outline at="menu" />,
  reveal: () => <div className="animate-enter-stagger flex flex-wrap gap-3">{['Draw the route', 'Check the bridge', 'Invite the group'].map(text => <Reveal key={text}><Card padding="md">{text}</Card></Reveal>)}</div>,
  'review-summary-button': () => <ReviewRow context={<p>Hanna asks if her bouquet is ready.</p>} summary={<ReviewSummaryButton onPress={nothing}>“Yes, you can pick it up from 14:00.”</ReviewSummaryButton>} review={<Button>Send reply</Button>} />,
  'review-values': () => <ReviewRow context={<p>Change the delivery of order 48213.</p>} summary={<ReviewValues items={[{label: 'Day', value: 'Friday', emphasis: true}, {label: 'Address', value: 'Damrak 12'}]} />} review={<Button>Approve</Button>} />,
  'checkbox-indicator': () => <div className="flex gap-3"><span className={check}><CheckboxIndicator isSelected isIndeterminate={false} /></span><span className={check}><CheckboxIndicator isSelected={false} isIndeterminate /></span></div>,
  'chat-composer-shell': () => <ChatComposerShell
    top={<ChatReplyPreview sender="Hanna Vos" text="Is my bouquet on its way?" onCancel={nothing} />}
    editor={<Textarea aria-label="Reply" placeholder="Write a reply" />}
    trailing={<Button>Send</Button>}
  />,
  'attachment-list': () => <AttachmentList aria-label="Files" variant="chip" onRemove={nothing} items={[
    {id: 'price', name: 'price-list.pdf', type: 'application/pdf', size: 245760},
    {id: 'photo', name: 'flowers.png', type: 'image/png', size: 912000},
    {id: 'notes', name: 'delivery-notes.md', type: 'text/markdown', size: 2048},
  ]} />,
  'kit-provider': () => <div className="flex flex-wrap gap-x-10 gap-y-4">
    <KitProvider locale="en-US"><div className="flex flex-col gap-1"><DateText value="2026-12-30" format="date" /><Amount value={1895.5} format={{style: 'currency', currency: 'EUR'}} /></div></KitProvider>
    <KitProvider locale="nl-NL"><div className="flex flex-col gap-1"><DateText value="2026-12-30" format="date" /><Amount value={1895.5} format={{style: 'currency', currency: 'EUR'}} /></div></KitProvider>
  </div>,
  // eslint-disable-next-line revido-kit/no-kit-restyle -- a Slot has no look of its own; passing these on is its whole job
  slot: () => <Slot className="rounded-control bg-primary px-3 py-2 font-medium text-primary-foreground"><span>Your own element</span></Slot>,
};
