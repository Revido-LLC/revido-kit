'use client';

import {useState} from 'react';
import {
  AppFrame, Avatar, Badge, Button, Conversation, ConversationRow, DescriptionList, EmptyState, ListView, Menu, MenuItem, MenuTrigger, SearchField, SectionHeading, Sidebar, SidebarAccount,
  SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarTrigger, Skeleton, ThreadHeader, Toaster, toast,
} from '@revido/kit';
import {Archive, ChevronDown, Clock, Ellipsis, Inbox, PencilLine, Rocket, Tag} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {ITEMS, PEOPLE, type Folder, type Item} from './data';
import {Messages} from './messages';
import {channelName, Person} from './person';
import {ReplyArea} from './reply-area';

const FOLDERS = [{id: 'inbox', name: 'Inbox', icon: Inbox}, {id: 'snoozed', name: 'Snoozed', icon: Clock}, {id: 'archive', name: 'Archive', icon: Archive}] as const;
const LABELS = ['Hike', 'Quote', 'Billing', 'Rental'] as const;
const TOASTS = {toasterId: 'inbox'};

export function InboxApp({status = 'ready', onRetry}: AppProps) {
  const [items, setItems] = useState(ITEMS);
  const [folder, setFolder] = useState<Folder>('inbox');
  const [label, setLabel] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('hanna');
  const [showsThread, setShowsThread] = useState(false);
  const [sent, setSent] = useState<Record<string, string[]>>({});
  const own = status === 'empty' ? [] : items;
  const inFolder = own.filter(item => label ? item.label?.[0] === label : item.folder === folder);
  const shown = inFolder.filter(item => `${item.name} ${item.preview}`.toLowerCase().includes(query.trim().toLowerCase()));
  const item = inFolder.find(({id}) => id === selected) ?? inFolder[0];
  const change = (id: string, values: Partial<Item>) => setItems(all => all.map(entry => entry.id === id ? {...entry, ...values} : entry));
  const place = label ?? FOLDERS.find(({id}) => id === folder)!.name;
  const go = (next: Folder, nextLabel: string | null = null) => {setFolder(next); setLabel(nextLabel); setShowsThread(false); setQuery('');};
  const open = (id: string) => {setSelected(id); setShowsThread(true); change(id, {unread: false});};

  function move(entry: Item, to: Folder) {
    change(entry.id, {folder: to});
    setShowsThread(false);
    toast(to === 'archive' ? `${entry.name} archived` : to === 'snoozed' ? `${entry.name} comes back tomorrow` : `${entry.name} is back in the inbox`, {...TOASTS, action: {label: 'Undo', onClick: () => change(entry.id, {folder: entry.folder})}});
  }

  return <Screen><SidebarProvider>
    <AppFrame contentAs="div" sidebar={<Sidebar aria-label="Main">
      <SidebarHeader><AppLogo icon={Rocket} name="Trailhead" /></SidebarHeader>
      <SidebarContent>
        <SidebarGroup>{FOLDERS.map(({id, name, icon: Glyph}) => <SidebarItem key={id} icon={<Glyph />} isActive={!label && folder === id} onPress={() => go(id)}
          count={(id === 'inbox' ? own.filter(entry => entry.folder === id && entry.unread).length : own.filter(entry => entry.folder === id).length) || undefined} countTone={id === 'inbox' ? 'attention' : 'quiet'}>{name}</SidebarItem>)}</SidebarGroup>
        <SidebarGroup label="Labels">{LABELS.map(name => <SidebarItem key={name} icon={<Tag />} isActive={label === name} onPress={() => go('inbox', name)}>{name}</SidebarItem>)}</SidebarGroup>
      </SidebarContent>
      <SidebarFooter><SidebarAccount name="Milan Peters" description="Trailhead" aria-label="Account menu for Milan Peters" menu={<Menu><MenuItem id="settings">Settings</MenuItem><MenuItem id="out">Log out</MenuItem></Menu>} /></SidebarFooter>
    </Sidebar>}>
      <div className="@container/inbox flex min-h-0 min-w-0 flex-1">
        <section aria-label={place} className={`min-h-0 w-full shrink-0 flex-col border-border-subtle @min-[44rem]/inbox:flex @min-[44rem]/inbox:w-(--size-step-80) @min-[44rem]/inbox:border-e @min-[64rem]/inbox:w-(--size-step-96) ${showsThread ? 'hidden' : 'flex'}`}>
          <div className="flex h-(--size-step-16) shrink-0 items-center gap-2 px-4"><SidebarTrigger /><SectionHeading level={1} size="lg" title={place} className="shrink-0" /><div className="flex min-w-0 flex-1 justify-end"><SearchField aria-label="Search the inbox" placeholder="Search" value={query} onChange={setQuery} className="w-full max-w-(--size-step-48)" /></div></div>
          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
            {status === 'error' ? <LoadError what="Your messages" onRetry={onRetry} /> : status === 'loading' ? <div role="status" aria-label="Loading messages" className="p-2"><Skeleton variant="conversations" rows={6} /></div>
              // Pressing the open row clears the selection. On a phone that row must open again, so an empty selection keeps the current one.
              : <ListView aria-label="Conversations" selectionMode="single" selectedKeys={item ? [item.id] : []} onSelectionChange={keys => {const key = [...keys as Set<string>][0] ?? item?.id; if (key) open(key);}}
                renderEmptyState={() => query ? <p className="p-4 text-body text-foreground-tertiary">Nothing found.</p> : <EmptyState headingLevel={2} density="compact" icon={Inbox} title={folder === 'inbox' ? 'Everything is answered' : 'Nothing here'} description={folder === 'inbox' ? 'New chats and emails arrive here.' : undefined} />}>
                {shown.map(entry => <ConversationRow key={entry.id} id={entry.id} leading={<Person item={entry} />} title={entry.name} time={entry.time} preview={sent[entry.id]?.length ? `You: ${sent[entry.id]!.at(-1)}` : entry.preview} isUnread={entry.unread}
                  labels={entry.label && <Badge size="sm" tone={entry.label[1]}>{entry.label[0]}</Badge>} reply={entry.reply && !sent[entry.id]?.length ? {icon: <PencilLine />, ...entry.reply} : undefined} owner={entry.owner && <Avatar size="sm" name={entry.owner} />}
                  actions={<>{/* A narrow row keeps its room for the name and the time: the open conversation has both in its menu. */}<Button variant="quiet" size="icon-sm" className="hidden @min-[24rem]/inbox:inline-flex" aria-label={`Snooze ${entry.name}`} onPress={() => move(entry, 'snoozed')}><Clock aria-hidden /></Button><Button variant="quiet" size="icon-sm" className="hidden @min-[20rem]/inbox:inline-flex" aria-label={`Archive ${entry.name}`} onPress={() => move(entry, 'archive')}><Archive aria-hidden /></Button></>} />)}
              </ListView>}
          </div>
        </section>
        {item && status === 'ready' ? <>
          <section aria-label={`Conversation with ${item.name}`} className={`min-h-0 min-w-0 flex-1 flex-col @min-[44rem]/inbox:flex ${showsThread ? 'flex' : 'hidden'}`}>
            <ThreadHeader headingLevel={2} leading={<Person item={item} />} title={item.name} description={`${item.address} · ${channelName[item.channel]}`} labels={item.label && <Badge size="sm" tone={item.label[1]}>{item.label[0]}</Badge>}
              {...(showsThread ? {onBack: () => setShowsThread(false), backLabel: 'Back to the inbox', backUntil: 'md' as const} : {})} actions={<>
                <MenuTrigger>
                  <Button variant="ghost" size="sm" aria-label={`Owner: ${item.owner ?? 'nobody'}`}>{item.owner && <Avatar size="sm" name={item.owner} aria-hidden />}<span className="hidden sm:inline">{item.owner?.split(' ')[0] ?? 'Assign'}</span><ChevronDown aria-hidden /></Button>
                  <Menu aria-label="Owner" onAction={key => change(item.id, {owner: String(key)})}>{PEOPLE.map(name => <MenuItem key={name} id={name}>{name}</MenuItem>)}</Menu>
                </MenuTrigger>
                <MenuTrigger>
                  <Button variant="ghost" size="icon-sm" aria-label="More actions"><Ellipsis aria-hidden /></Button>
                  <Menu aria-label="More actions" onAction={key => key === 'unread' ? change(item.id, {unread: true}) : move(item, key as Folder)}>
                    {FOLDERS.filter(({id}) => id !== item.folder).map(({id}) => <MenuItem key={id} id={id}>{id === 'inbox' ? 'Move to inbox' : id === 'snoozed' ? 'Snooze until tomorrow' : 'Archive'}</MenuItem>)}
                    <MenuItem id="unread">Mark as unread</MenuItem>
                  </Menu>
                </MenuTrigger>
              </>} />
            <Conversation key={item.id} width="wide" aria-label="Messages" footer={<ReplyArea item={item} onSend={text => setSent(all => ({...all, [item.id]: [...(all[item.id] ?? []), text]}))} />}>
              <Messages item={item} sent={sent[item.id] ?? []} />
            </Conversation>
          </section>
          <aside aria-label="Customer" className="hidden w-(--size-step-72) shrink-0 flex-col gap-6 overflow-y-auto border-s border-border-subtle p-6 @min-[80rem]/inbox:flex">
            <div className="flex flex-col items-center gap-3 text-center"><Person item={item} size="2xl" /><SectionHeading title={item.name} level={3} description="Customer since 2024" className="items-center" /></div>
            <DescriptionList items={[{term: channelName[item.channel], details: item.address}, {term: 'Last hike', details: '12 January'}, {term: 'People in the group', details: item.company ? '12' : '1'}]} />
          </aside>
        </> : <div className="hidden flex-1 @min-[44rem]/inbox:flex">{status === 'loading' ? <div className="flex-1 p-6"><Skeleton className="h-full w-full" /></div> : null}</div>}
      </div>
    </AppFrame>
    <Toaster id={TOASTS.toasterId} />
  </SidebarProvider></Screen>;
}
