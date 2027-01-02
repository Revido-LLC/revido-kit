'use client';

import {useState} from 'react';
import {
  AppFrame, EmptyState, PageBar, PageContent, PageProvider, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarTrigger, Skeleton, Toaster, toast,
} from '@revido/kit';
import {Flower2, MessagesSquare, Package} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {Conversations} from './conversations';
import {ORDERS, TALKS} from './data';
import {OrderSheet, Orders} from './orders';

const TOASTS = {toasterId: 'support'};

export function SupportApp({status = 'ready', onRetry}: AppProps) {
  const [place, setPlace] = useState<'conversations' | 'orders'>('conversations');
  const [talks, setTalks] = useState(TALKS);
  const [orders, setOrders] = useState(ORDERS);
  const [talkId, setTalkId] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const order = orders.find(({id}) => id === orderId);
  const change = (id: string, values: (talk: typeof TALKS[number]) => Partial<typeof TALKS[number]>) => setTalks(all => all.map(talk => talk.id === id ? {...talk, ...values(talk)} : talk));
  const title = place === 'orders' ? 'Orders' : 'Conversations';

  return <Screen><SidebarProvider><PageProvider>
    <AppFrame contentAs="div" sidebar={<Sidebar aria-label="Petal & Stem">
      <SidebarHeader><AppLogo icon={Flower2} name="Petal & Stem" /></SidebarHeader>
      <SidebarContent><SidebarGroup>
        <SidebarItem icon={<MessagesSquare />} isActive={place === 'conversations'} onPress={() => setPlace('conversations')} count={talks.filter(talk => talk.unread && !talk.closed).length || undefined}>Conversations</SidebarItem>
        <SidebarItem icon={<Package />} isActive={place === 'orders'} onPress={() => setPlace('orders')}>Orders</SidebarItem>
      </SidebarGroup></SidebarContent>
    </Sidebar>}>
      {status !== 'ready' ? <>
        <PageBar crumbs={[{label: title}]} titleSize="large" leading={<SidebarTrigger />} />
        <PageContent>{status === 'error' ? <LoadError what={title} onRetry={onRetry} />
          : status === 'loading' ? <div role="status" aria-label={`Loading ${title.toLowerCase()}`} className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"><Skeleton variant="conversations" rows={6} /><Skeleton className="h-full min-h-(--size-step-72) w-full" /></div>
            : <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={Flower2} title={place === 'orders' ? 'No orders yet' : 'No messages yet'} description="Put your shop online, and customers can order and ask you things." /></div>}</PageContent>
      </> : place === 'orders' ? <Orders orders={orders} onOpen={setOrderId} />
        : <Conversations talks={talks} orders={orders} openId={talkId} onOrder={setOrderId}
          onOpen={id => {setTalkId(id); if (id) change(id, () => ({unread: false}));}}
          onSend={(id, text) => change(id, talk => ({unread: false, time: '10:45', messages: [...talk.messages, {id: `${id}-${talk.messages.length + 1}`, out: true, time: '10:45', text}]}))}
          onClose={(id, closed) => {change(id, () => ({closed})); setTalkId(null); if (closed) toast('Conversation closed', {...TOASTS, action: {label: 'Undo', onClick: () => change(id, () => ({closed: false}))}});}} />}
    </AppFrame>
    {order && <OrderSheet key={order.id} order={order} onClose={() => setOrderId(null)} onChange={values => {setOrders(all => all.map(item => item.id === order.id ? {...item, ...values} : item)); toast.success(`Order ${order.id} saved`, TOASTS);}} />}
    <Toaster id={TOASTS.toasterId} />
  </PageProvider></SidebarProvider></Screen>;
}
