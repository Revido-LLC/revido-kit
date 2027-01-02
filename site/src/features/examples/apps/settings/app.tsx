'use client';

import {useState} from 'react';
import {
  AppFrame, Button, Card, EmptyState, PageBar, PageContent, PageProvider, SectionHeading, Sidebar, SidebarAccount, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider,
  SidebarTrigger, Skeleton, Switch, Toaster, toast, Menu, MenuItem,
} from '@revido/kit';
import {Bell, Flower2, ReceiptText, ShieldCheck, Store, Users} from 'lucide-react';
import {AppLogo, LoadError, Screen, type AppProps} from '../shared';
import {MEMBERS, NOTICES, PLANS, STUDIO, type PlanId} from './data';
import {Plan} from './plan';
import {Security} from './security';
import {StudioForm} from './studio-form';
import {Team} from './team';

const PLACES = [{name: 'Studio', icon: Store}, {name: 'Team', icon: Users}, {name: 'Notifications', icon: Bell}, {name: 'Plan', icon: ReceiptText}, {name: 'Security', icon: ShieldCheck}] as const;
const TOASTS = {toasterId: 'settings'};

export function SettingsApp({status = 'ready', onRetry}: AppProps) {
  const [place, setPlace] = useState<typeof PLACES[number]['name']>('Studio');
  const [studio, setStudio] = useState(STUDIO);
  const [members, setMembers] = useState(MEMBERS);
  const [plan, setPlan] = useState<PlanId>('studio');
  const [notices, setNotices] = useState<Record<string, boolean>>({done: true, warm: true, class: true, week: false});
  const [deleted, setDeleted] = useState(false);

  return <Screen><SidebarProvider><PageProvider>
    <AppFrame contentAs="div" sidebar={<Sidebar aria-label="Settings">
      <SidebarHeader><AppLogo icon={Flower2} name="Petal & Stem" /></SidebarHeader>
      <SidebarContent><SidebarGroup label="Settings">
        {PLACES.map(({name, icon: Glyph}) => <SidebarItem key={name} icon={<Glyph />} isActive={place === name} onPress={() => setPlace(name)} {...(name === 'Team' ? {count: members.length, countTone: 'quiet' as const} : {})}>{name}</SidebarItem>)}
      </SidebarGroup></SidebarContent>
      <SidebarFooter><SidebarAccount name="Vera Lindholm" description="Owner" aria-label="Account menu for Vera Lindholm" menu={<Menu><MenuItem id="out">Log out</MenuItem></Menu>} /></SidebarFooter>
    </Sidebar>}>
      <PageBar crumbs={[{label: place}]} titleSize="large" leading={<SidebarTrigger />} />
      <PageContent><div className="grid flex-1 grid-cols-[minmax(0,56rem)] content-start justify-center gap-4">
        {status === 'error' ? <LoadError what="Your settings" onRetry={onRetry} />
          : status === 'loading' ? <div role="status" aria-label="Loading settings" className="flex flex-col gap-4"><Skeleton className="h-(--size-step-72) w-full" /><Skeleton className="h-(--size-step-48) w-full" /></div>
            : status === 'empty' || deleted ? <EmptyState headingLevel={2} icon={Store} title={deleted ? 'The studio is deleted' : 'You have no studio yet'} description="Start with a name. You can change everything later." actionLabel={deleted ? 'Bring the sample back' : 'Make a studio'} onAction={() => {setDeleted(false); onRetry?.();}} />
              : place === 'Studio' ? <StudioForm studio={studio} onSave={setStudio} />
                : place === 'Team' ? <Team members={members} seats={PLANS.find(({id}) => id === plan)!.seats} onChange={setMembers} />
                  : place === 'Plan' ? <Plan plan={plan} people={members.length} onChange={setPlan} />
                    : place === 'Security' ? <Security studio={studio.name} onDelete={() => setDeleted(true)} />
                      : <Card padding="lg"><div className="flex flex-col gap-6">
                        <SectionHeading title="Tell me when" description="By email and on your phone. Each switch saves by itself." actions={<Button size="sm" variant="outline" onPress={() => toast.success('Test sent to your phone', TOASTS)}>Send a test</Button>} />
                        {NOTICES.map(({id, title, text, locked}) => <Switch key={id} isSelected={notices[id]} isDisabled={locked} description={text} onChange={on => setNotices(all => ({...all, [id]: on}))}>{title}</Switch>)}
                      </div></Card>}
      </div></PageContent>
    </AppFrame>
    <Toaster id={TOASTS.toasterId} />
  </PageProvider></SidebarProvider></Screen>;
}
