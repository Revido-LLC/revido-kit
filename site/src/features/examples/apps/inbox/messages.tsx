'use client';

import {Button, ChatBubble, ChatDaySeparator, ChatMessageGroup, EmailMessage, EmailThread, Icon} from '@revido/kit';
import {Reply} from 'lucide-react';
import {club, contacts, trailhead, type Item} from './data';

/** The conversation of one person, in chat bubbles or as email. */
export function Messages({item, sent}: {item: Item; sent: readonly string[]}) {
  if (item.id === 'hanna') return <ChatMessages sent={sent} />;
  if (item.id === 'club') return <EmailMessages sent={sent} />;
  if (item.channel === 'chat') return <div className="flex flex-col gap-4">
    <ChatDaySeparator>{item.time.includes(':') ? 'Today' : item.time}</ChatDaySeparator>
    <ChatMessageGroup direction="in" sender={item.name} showSender={false}><ChatBubble messageId="only" sender={item.name} direction="in" position="single" time={item.time} text={item.preview} /></ChatMessageGroup>
    {sent.map((text, index) => <ChatBubble key={index} messageId={`own-${index}`} sender="You" direction="out" time="Now" status="sent" text={text} />)}
  </div>;
  return <EmailThread subject={item.preview}>
    <EmailMessage sender={item.name} email={item.address} to={[trailhead]} time={item.time} text={`Hello,\n\n${item.preview}\n\nKind regards,\n${item.name}`} />
    {sent.map((text, index) => <EmailMessage key={index} defaultExpanded sender="You" to={[{name: item.name, email: item.address}]} time="Now" status="sent" text={text} />)}
  </EmailThread>;
}

export function ChatMessages({sent}: {sent: readonly string[]}) {
  return <div className="flex flex-col gap-4">
    <ChatDaySeparator>Yesterday</ChatDaySeparator>
    <ChatMessageGroup direction="in" sender="Hanna Vos" showSender={false}>
      <ChatBubble messageId="1" sender="Hanna Vos" direction="in" position="first" time="16:20" text="Hello, I would like to join the Ridge loop on Saturday. I have not walked it before." />
      <ChatBubble messageId="2" sender="Hanna Vos" direction="in" position="last" time="16:21" text="Can I also rent snowshoes for it? I wear size 39, and I have no poles." />
    </ChatMessageGroup>
    <ChatMessageGroup direction="out" sender="Milan Peters" showSender={false}>
      <ChatBubble messageId="3" sender="Milan Peters" direction="out" position="single" time="17:05" status="read" text={'Hi Hanna, I will ask the guide and look for snowshoes in your size. Together it stays below €90.'} />
    </ChatMessageGroup>
    <ChatDaySeparator>Today</ChatDaySeparator>
    <ChatMessageGroup direction="in" sender="Hanna Vos" showSender={false}>
      <ChatBubble messageId="4" sender="Hanna Vos" direction="in" position="first" time="10:31" text="That sounds good 👍" reactions={[{emoji: '❤️', count: 1}]} />
      <ChatBubble messageId="5" sender="Hanna Vos" direction="in" position="last" time="10:32" text="Is there a place for me?" />
    </ChatMessageGroup>
    {sent.length > 0 && <ChatMessageGroup direction="out" sender="Milan Peters" showSender={false}>
      {sent.map((text, index) => <ChatBubble key={index} messageId={`sent-${index}`} sender="Milan Peters" direction="out" time="10:40" status="sent" text={text} position={sent.length === 1 ? 'single' : index === 0 ? 'first' : index === sent.length - 1 ? 'last' : 'middle'} />)}
    </ChatMessageGroup>}
  </div>;
}

const replyTo = (name: string) => <Button variant="quiet" size="icon-sm" aria-label={`Reply to ${name}`}><Icon as={Reply} tone="inherit" className="rtl:-scale-x-100" /></Button>;

export function EmailMessages({sent}: {sent: readonly string[]}) {
  return <EmailThread subject="Spring hike for twelve people">
    <EmailMessage sender={club.name} email={club.email} to={[trailhead]} time="Mon 16:20" text={'Hello,\n\nLast year you guided our spring hike. Can you do that again?'} actions={replyTo(club.name)} />
    <EmailMessage sender="Ines Costa" email="ines@trailhead.example" senderLabel="Team" to={[club]} time="Mon 17:05" text="Gladly. How many people are you this year, and do you want to rent snowshoes?" actions={replyTo('Ines Costa')} />
    <EmailMessage isUnread sender={club.name} email={club.email} to={[trailhead]} cc={[contacts[3]!]} time="Today, 09:41" actions={replyTo(club.name)}
      text={'Hi Ines,\n\nWe are twelve this year. Four of us need snowshoes, the list is attached.\n\nCan you send us a price and a day in the first week of March?\n\nKind regards,\nJoris'}
      attachments={[{id: 'people', name: 'Club members 2027.xlsx', type: 'application/vnd.ms-excel', size: 24_576}, {id: 'sizes', name: 'Shoe sizes.pdf', type: 'application/pdf', size: 96_256}]} onOpenAttachment={() => {}} />
    {sent.map((text, index) => <EmailMessage key={index} defaultExpanded sender="Ines Costa" email="ines@trailhead.example" senderLabel="Team" to={[club]} time="Now" status="sent" text={text} />)}
  </EmailThread>;
}
