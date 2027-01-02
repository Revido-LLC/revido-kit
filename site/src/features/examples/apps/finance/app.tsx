'use client';

import {useState} from 'react';
import {
  AppFrame, EmptyState, PageBar, PageContent, PageProvider, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarTrigger, Skeleton, Toaster, toast,
} from '@revido/kit';
import {ArrowLeftRight, ChartNoAxesColumn, CreditCard, FileText, Landmark, PlugZap} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {Cards} from './cards';
import {CARDS, INVOICES, PAYMENTS} from './data';
import {Invoices} from './invoices';
import {Overview} from './overview';
import {PaymentSheet, Payments} from './payments';

const PLACES = [{name: 'Overview', icon: ChartNoAxesColumn}, {name: 'Payments', icon: ArrowLeftRight}, {name: 'Invoices', icon: FileText}, {name: 'Cards', icon: CreditCard}] as const;
const TOASTS = {toasterId: 'finance'};

export function FinanceApp({status = 'ready', onRetry}: AppProps) {
  const [place, setPlace] = useState<typeof PLACES[number]['name']>('Overview');
  const [payments, setPayments] = useState(PAYMENTS);
  const [invoices, setInvoices] = useState(INVOICES);
  const [cards, setCards] = useState(CARDS);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = payments.find(({id}) => id === openId);
  const late = invoices.filter(invoice => invoice.status === 'late');
  const invoice = (id: string, change: Partial<typeof INVOICES[number]>) => setInvoices(all => all.map(item => item.id === id ? {...item, ...change} : item));

  return <Screen><SidebarProvider><PageProvider>
    <AppFrame contentAs="div" sidebar={<Sidebar aria-label="Tally">
      <SidebarHeader><AppLogo icon={Landmark} name="Tally" /></SidebarHeader>
      <SidebarContent><SidebarGroup label="Money">
        {PLACES.map(({name, icon: Glyph}) => <SidebarItem key={name} icon={<Glyph />} isActive={place === name} onPress={() => setPlace(name)} count={name === 'Invoices' && late.length ? late.length : undefined}>{name}</SidebarItem>)}
      </SidebarGroup></SidebarContent>
    </Sidebar>}>
      <PageBar crumbs={[{label: place}]} leading={<SidebarTrigger />} />
      <PageContent>
        {status === 'error' ? <LoadError what="Your accounts" onRetry={onRetry} />
          : status === 'loading' ? <div role="status" aria-label="Loading your accounts" className="flex flex-col gap-3"><div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[1, 2, 3, 4].map(key => <Skeleton key={key} variant="stat" />)}</div><Skeleton className="h-(--size-step-72) w-full" /><Skeleton variant="table" rows={4} /></div>
            : status === 'empty' ? <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={PlugZap} title="Connect your bank" description="Payments appear here a few minutes later." actionLabel="Connect a bank" onAction={() => toast('This is a sample app', TOASTS)} /></div>
              : place === 'Payments' ? <Payments payments={payments} onOpen={setOpenId} />
                : place === 'Invoices' ? <Invoices invoices={invoices} onRemind={id => {invoice(id, {reminded: true}); toast.success('Reminder sent', TOASTS);}} onPaid={id => {invoice(id, {status: 'paid'}); toast.success(`Invoice ${id} is paid`, TOASTS);}} />
                  : place === 'Cards' ? <Cards cards={cards} onChange={(id, change) => setCards(all => all.map(card => card.id === id ? {...card, ...change} : card))} />
                    : <Overview payments={payments} late={{count: late.length, total: late.reduce((sum, {amount}) => sum + amount, 0)}} onPayment={setOpenId} onAll={() => setPlace('Payments')} />}
      </PageContent>
    </AppFrame>
    {open && <PaymentSheet payment={open} onClose={() => setOpenId(null)} onSave={change => {setPayments(all => all.map(payment => payment.id === open.id ? {...payment, ...change} : payment)); setOpenId(null); toast.success('Payment saved', TOASTS);}} />}
    <Toaster id={TOASTS.toasterId} />
  </PageProvider></SidebarProvider></Screen>;
}
