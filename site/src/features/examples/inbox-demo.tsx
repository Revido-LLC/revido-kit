'use client';

import {useState, type ReactNode} from 'react';
import {
  AppFrame, Avatar, Badge, Button, ChatBubble, ChatDaySeparator, ChatMessageGroup, ComposerSurface, Conversation, ConversationRow,
  DescriptionList, DraftStatus, EmailMessage, EmailThread, Icon, ListView, Menu, MenuItem, MenuTrigger, RecipientFields, SearchField,
  Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarToggle, SidebarTrigger, ThreadHeader,
  useSidebar, type RecipientFieldsValue,
} from '@revido/kit';
import {EditorComposer, fromMarkdown} from '@revido/kit/editor';
import {Archive, ArrowUp, CalendarDays, ChevronDown, Clock, Ellipsis, Inbox, Mail, MessageCircle, PencilLine, Reply, Send, Users, Wrench, X} from 'lucide-react';

const hanna = {name: 'Hanna Vos', email: 'hanna@example.com'};
const club = {name: 'Riverside Cycling Club', email: 'club@example.org'};
const workshop = {name: 'Spoke Workshop', email: 'hello@spoke.example', isMe: true};
const contacts = [hanna, club, {name: 'Tom Okafor', email: 'tom@example.com'}, {name: 'Ana Lima', email: 'ana@example.net'}];

type Channel = 'chat' | 'email';
type Tone = 'category-1' | 'category-2' | 'category-3' | 'category-4';
interface Item {id: string; name: string; company?: boolean; channel: Channel; time: string; preview: string; label?: [string, Tone]; reply?: {text: string; value?: string}; owner?: string; unread?: boolean; address: string}

const items: Item[] = [
  {id: 'hanna', name: 'Hanna Vos', channel: 'chat', time: '10:32', preview: 'Is my bike ready today?', label: ['Repair', 'category-1'], reply: {text: 'Chain and brake pads replaced', value: '€\u00a084.50'}, owner: 'Milan Peters', address: '+31 20 555 0142'},
  {id: 'club', name: 'Riverside Cycling Club', company: true, channel: 'email', time: '09:41', preview: 'Spring check for twelve bikes', label: ['Quote', 'category-2'], reply: {text: 'Quote with two dates', value: '€\u00a01,284.00'}, owner: 'Ines Costa', unread: true, address: 'club@example.org'},
  {id: 'tom', name: 'Tom Okafor', channel: 'chat', time: '09:05', preview: 'My rear wheel clicks when I ride uphill', label: ['Repair', 'category-1'], reply: {text: 'Free check on Thursday'}, unread: true, address: '+31 20 555 0177'},
  {id: 'ana', name: 'Ana Lima', channel: 'email', time: 'Yesterday', preview: 'Invoice for the new saddle', label: ['Billing', 'category-3'], owner: 'Milan Peters', address: 'ana@example.net'},
  {id: 'sam', name: 'Sam Reyes', channel: 'chat', time: 'Yesterday', preview: 'Thanks, it rides like new!', address: '+31 20 555 0119'},
  {id: 'noor', name: 'Noor Haddad', channel: 'email', time: 'Mon', preview: 'Do you rent out cargo bikes?', label: ['Rental', 'category-4'], owner: 'Ines Costa', address: 'noor@example.com'},
];

/** The prepared answers in full, per conversation. */
const replies: Record<string, string> = {
  hanna: 'Hi Hanna, your bike is ready. We replaced the chain and both brake pads. The total is €\u00a084.50. You can collect it today until 18:00.',
  club: 'Hi Joris,\n\nWe can check all twelve bikes on Tuesday 3 or Thursday 5 March. The total is €\u00a01,284.00, small parts included.\n\nWhich day suits the club best?\n\nKind regards,\nInes',
  tom: 'Hi Tom, that sounds like a loose spoke. Can you bring the bike on Thursday? The check is free.',
};

const channelIcon = {chat: MessageCircle, email: Mail};
const channelName = {chat: 'Chat', email: 'Email'};
const Person = ({item, size = 'xl'}: {item: Item; size?: 'xl' | '2xl'}) => <Avatar size={size} name={item.name}
  badge={<span className={`flex size-full items-center justify-center ${item.channel === 'chat' ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground'}`}><Icon as={channelIcon[item.channel]} size="xs" tone="inherit" /></span>} badgeLabel={channelName[item.channel]} />;

function AppSidebar() {
  const {isRail} = useSidebar();
  return <Sidebar aria-label="Main">
    <SidebarHeader>{isRail ? null : <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">Spoke Workshop</span>}<SidebarToggle /></SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarItem icon={<Inbox />} count={2} isActive>Inbox</SidebarItem>
        <SidebarItem icon={<Send />}>Sent</SidebarItem>
        <SidebarItem icon={<Clock />} count={4} countTone="quiet">Snoozed</SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Workshop">
        <SidebarItem icon={<Wrench />}>Repairs</SidebarItem>
        <SidebarItem icon={<CalendarDays />}>Planning</SidebarItem>
        <SidebarItem icon={<Users />}>Customers</SidebarItem>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>;
}

function InboxList({selected, onSelect}: {selected: string; onSelect: (id: string) => void}) {
  const [query, setQuery] = useState('');
  const shown = items.filter(item => `${item.name} ${item.preview}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <div className="flex h-(--size-step-16) shrink-0 items-center gap-2 px-4"><SidebarTrigger /><h2 className="shrink-0 text-base font-semibold">Inbox</h2><div className="flex min-w-0 flex-1 justify-end"><SearchField aria-label="Search the inbox" placeholder="Search" value={query} onChange={setQuery} className="w-full max-w-(--size-step-48)" /></div></div>
    <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
      {/* Pressing the open row clears the selection. On a phone that row must open again, so an empty selection keeps the current one. */}
      <ListView aria-label="Conversations" selectionMode="single" selectedKeys={[selected]} onSelectionChange={keys => onSelect(String([...keys][0] ?? selected))} renderEmptyState={() => <p className="p-4 text-body text-foreground-tertiary">Nothing found.</p>}>
        {shown.map(item => <ConversationRow key={item.id} id={item.id} leading={<Person item={item} />} title={item.name} time={item.time} preview={item.preview} isUnread={item.unread}
          labels={item.label && <Badge size="sm" tone={item.label[1]}>{item.label[0]}</Badge>}
          reply={item.reply && {icon: <PencilLine />, ...item.reply}}
          owner={item.owner && <Avatar size="sm" name={item.owner} />}
          actions={<><Button variant="quiet" size="icon-sm" aria-label={`Snooze ${item.name}`}><Clock aria-hidden /></Button><Button variant="quiet" size="icon-sm" aria-label={`Archive ${item.name}`}><Archive aria-hidden /></Button></>} />)}
      </ListView>
    </div>
  </>;
}

function ChatMessages({sent}: {sent: readonly string[]}) {
  return <div className="flex flex-col gap-4">
    <ChatDaySeparator>Yesterday</ChatDaySeparator>
    <ChatMessageGroup direction="in" sender="Hanna Vos" showSender={false}>
      <ChatBubble messageId="1" sender="Hanna Vos" direction="in" position="first" time="16:20" text="Hello, I brought my bike in this morning. The chain keeps slipping in the highest gears." />
      <ChatBubble messageId="2" sender="Hanna Vos" direction="in" position="last" time="16:21" text="And the front brake squeals when it rains. Could you check both?" />
    </ChatMessageGroup>
    <ChatMessageGroup direction="out" sender="Milan Peters" showSender={false}>
      <ChatBubble messageId="3" sender="Milan Peters" direction="out" position="single" time="17:05" status="read" text={'Hi Hanna, we will replace the chain and check the brake pads. I expect it to stay below €\u00a090.'} />
    </ChatMessageGroup>
    <ChatDaySeparator>Today</ChatDaySeparator>
    <ChatMessageGroup direction="in" sender="Hanna Vos" showSender={false}>
      <ChatBubble messageId="4" sender="Hanna Vos" direction="in" position="first" time="10:31" text="That sounds good 👍" reactions={[{emoji: '❤️', count: 1}]} />
      <ChatBubble messageId="5" sender="Hanna Vos" direction="in" position="last" time="10:32" text="Is my bike ready today?" />
    </ChatMessageGroup>
    {sent.length > 0 && <ChatMessageGroup direction="out" sender="Milan Peters" showSender={false}>
      {sent.map((text, index) => <ChatBubble key={index} messageId={`sent-${index}`} sender="Milan Peters" direction="out" time="10:40" status="sent" text={text} position={sent.length === 1 ? 'single' : index === 0 ? 'first' : index === sent.length - 1 ? 'last' : 'middle'} />)}
    </ChatMessageGroup>}
  </div>;
}

const replyTo = (name: string) => <Button variant="quiet" size="icon-sm" aria-label={`Reply to ${name}`}><Icon as={Reply} tone="inherit" className="rtl:-scale-x-100" /></Button>;

function EmailMessages({sent}: {sent: readonly string[]}) {
  return <EmailThread subject="Spring check for twelve bikes">
    <EmailMessage sender={club.name} email={club.email} to={[workshop]} time="Mon 16:20" text={'Hello,\n\nLast year you checked our bikes before the season. Can you do that again?'} actions={replyTo(club.name)} />
    <EmailMessage sender="Ines Costa" email="ines@spoke.example" senderLabel="Team" to={[club]} time="Mon 17:05" text="Gladly. How many bikes is it this year, and do any of them need new tyres?" actions={replyTo('Ines Costa')} />
    <EmailMessage isUnread sender={club.name} email={club.email} to={[workshop]} cc={[contacts[3]!]} time="Today, 09:41" actions={replyTo(club.name)}
      text={'Hi Ines,\n\nTwelve bikes this year. Four need new tyres, the list is attached.\n\nCan you send us a price and a day in the first week of March?\n\nKind regards,\nJoris'}
      attachments={[{id: 'bikes', name: 'Club bikes 2026.xlsx', type: 'application/vnd.ms-excel', size: 24_576}, {id: 'photo', name: 'Tyre sizes.pdf', type: 'application/pdf', size: 96_256}]} onOpenAttachment={() => {}} />
    {sent.map((text, index) => <EmailMessage key={index} defaultExpanded sender="Ines Costa" email="ines@spoke.example" senderLabel="Team" to={[club]} time="Now" status="sent" text={text} />)}
  </EmailThread>;
}

/** A prepared answer that can be sent as it is or edited first; after that, an empty composer. */
function ReplyArea({item, onSend}: {item: Item; onSend: (text: string) => void}) {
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

function CustomerPanel({item}: {item: Item}) {
  return <aside aria-label="Customer" className="hidden w-(--size-step-72) shrink-0 flex-col gap-6 overflow-y-auto border-s border-border-subtle p-6 @min-[80rem]/inbox:flex">
    <div className="flex flex-col items-center gap-1 text-center"><Person item={item} size="2xl" /><h3 className="pt-2 text-base font-semibold">{item.name}</h3><p className="text-body text-foreground-tertiary">Customer since 2024</p></div>
    <DescriptionList items={[{term: channelName[item.channel], details: item.address}, {term: 'Last repair', details: '12 January'}, {term: 'Bikes', details: item.company ? '12' : '1'}]} />
  </aside>;
}

/** A whole app screen: every part follows the theme, so the same code can look flat or raised, dense or soft. */
export function InboxDemo(): ReactNode {
  const [selected, setSelected] = useState('hanna');
  const [showsThread, setShowsThread] = useState(false);
  const [sent, setSent] = useState<Record<string, string[]>>({});
  const item = items.find(({id}) => id === selected)!;
  const own = sent[item.id] ?? [];
  return <SidebarProvider><div className="flex h-(--screen-height,52rem) min-h-(--size-step-160) min-w-0">
    <AppFrame contentAs="div" sidebar={<AppSidebar />}>
      <div className="@container/inbox flex min-h-0 min-w-0 flex-1">
        <section aria-label="Inbox" className={`min-h-0 w-full shrink-0 flex-col border-border-subtle @min-[44rem]/inbox:flex @min-[44rem]/inbox:w-(--size-step-80) @min-[44rem]/inbox:border-e @min-[64rem]/inbox:w-(--size-step-96) ${showsThread ? 'hidden' : 'flex'}`}>
          <InboxList selected={selected} onSelect={id => {setSelected(id); setShowsThread(true);}} />
        </section>
        <section aria-label={`Conversation with ${item.name}`} className={`min-h-0 min-w-0 flex-1 flex-col @min-[44rem]/inbox:flex ${showsThread ? 'flex' : 'hidden'}`}>
          <ThreadHeader headingLevel={3} leading={<Person item={item} />} title={item.name} description={`${item.address} · ${channelName[item.channel]}`} labels={item.label && <Badge size="sm" tone={item.label[1]}>{item.label[0]}</Badge>} {...(showsThread ? {onBack: () => setShowsThread(false), backLabel: 'Back to the inbox', backUntil: 'md' as const} : {})} actions={<>
            {item.owner && <MenuTrigger><Button variant="ghost" size="sm" aria-label={`Owner: ${item.owner}`}><Avatar size="sm" name={item.owner} aria-hidden /><span className="hidden sm:inline">{item.owner.split(' ')[0]}</span><ChevronDown aria-hidden /></Button><Menu aria-label="Owner"><MenuItem>Milan Peters</MenuItem><MenuItem>Ines Costa</MenuItem></Menu></MenuTrigger>}
            <MenuTrigger><Button variant="ghost" size="icon-sm" aria-label="More actions"><Ellipsis aria-hidden /></Button><Menu aria-label="More actions"><MenuItem>Snooze</MenuItem><MenuItem>Archive</MenuItem></Menu></MenuTrigger>
          </>} />
          <Conversation key={item.id} width="wide" aria-label="Messages" footer={<ReplyArea item={item} onSend={text => setSent(current => ({...current, [item.id]: [...own, text]}))} />}>
            {item.id === 'hanna' ? <ChatMessages sent={own} /> : item.id === 'club' ? <EmailMessages sent={own} /> : item.channel === 'chat'
              ? <div className="flex flex-col gap-4"><ChatDaySeparator>{item.time.includes(':') ? 'Today' : item.time}</ChatDaySeparator><ChatMessageGroup direction="in" sender={item.name} showSender={false}><ChatBubble messageId="only" sender={item.name} direction="in" position="single" time={item.time} text={item.preview} /></ChatMessageGroup>{own.map((text, index) => <ChatBubble key={index} messageId={`own-${index}`} sender="You" direction="out" time="Now" status="sent" text={text} />)}</div>
              : <EmailThread subject={item.preview}><EmailMessage sender={item.name} email={item.address} to={[workshop]} time={item.time} text={`Hello,\n\n${item.preview}\n\nKind regards,\n${item.name}`} />{own.map((text, index) => <EmailMessage key={index} defaultExpanded sender="You" to={[{name: item.name, email: item.address}]} time="Now" status="sent" text={text} />)}</EmailThread>}
          </Conversation>
        </section>
        <CustomerPanel item={item} />
      </div>
    </AppFrame>
  </div></SidebarProvider>;
}
