'use client';

import {useState} from 'react';
import {Button, ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup, ChatThread, EmptyState, Icon, Input, PageBar, PageProvider, Skeleton, Toaster, toast} from '@revido/kit';
import {ArrowUp, MessageCircle, Route as RouteIcon, Truck, UserRound} from 'lucide-react';
import {LoadError, Screen, type AppProps} from '../shared';
import {NOTES, QUICK, STOPS, type Outcome} from './data';
import {Me} from './me';
import {Route} from './route';
import {StopScreen} from './stop-screen';

const PLACES = [{id: 'route', name: 'Route', title: 'Today', icon: RouteIcon}, {id: 'office', name: 'Office', title: 'Office', icon: MessageCircle}, {id: 'me', name: 'Me', title: 'Your day', icon: UserRound}] as const;
const TOASTS = {toasterId: 'delivery'};

/** Made for one hand and a phone outside: large targets, one clear next step, navigation at the bottom. */
export function DeliveryApp({status = 'ready', onRetry}: AppProps) {
  const [place, setPlace] = useState<typeof PLACES[number]['id']>('route');
  const [stops, setStops] = useState(STOPS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [notes, setNotes] = useState(NOTES);
  const [text, setText] = useState('');
  const open = stops.find(({id}) => id === openId);

  function finish(id: string, outcome: Outcome) {
    const set = (next?: Outcome) => setStops(all => all.map(stop => stop.id === id ? {...stop, outcome: next} : stop));
    set(outcome);
    setOpenId(null);
    toast.success(outcome.kind === 'delivered' ? `${stops.find(stop => stop.id === id)!.name} has it` : 'Saved. The office knows.', {...TOASTS, action: {label: 'Undo', onClick: () => set()}});
  }
  const send = (message: string) => {
    if (!message.trim()) return;
    setNotes(all => [...all, {id: `n${all.length + 1}`, out: true, time: '10:45', text: message.trim()}]);
    setText('');
  };

  return <Screen><PageProvider><div className="grid min-w-0 flex-1 grid-cols-[minmax(0,30rem)] justify-center bg-background-canvas"><div className="flex min-h-0 min-w-0 flex-col bg-background">
    {open ? <StopScreen key={open.id} stop={open} onBack={() => setOpenId(null)} onDone={outcome => finish(open.id, outcome)} /> : <>
      <PageBar titleSize="large" crumbs={[{label: PLACES.find(({id}) => id === place)!.title}]} trailing={<span className="pe-2 text-foreground-secondary">Wed 30 Dec</span>} />
      {status === 'error' ? <LoadError what="Your route" onRetry={onRetry} />
        : status === 'loading' ? <div role="status" aria-label="Loading your route" className="flex flex-1 flex-col gap-6 p-4"><Skeleton className="h-(--size-step-8) w-full" /><Skeleton className="h-(--size-step-64) w-full" /><Skeleton variant="list" rows={4} /></div>
          : status === 'empty' && place === 'route' ? <div className="grid flex-1 place-items-center"><EmptyState headingLevel={2} icon={Truck} title="No stops today" description="Ask the office, or enjoy a day off." actionLabel="Write to the office" onAction={() => setPlace('office')} /></div>
            : place === 'office' ? <>
              <ChatThread variant="direct" aria-label="Messages with the office" messageIds={notes.map(({id}) => id)} className="min-h-0 flex-1">
                <ChatDaySeparator>Today</ChatDaySeparator>
                {notes.map(note => <ChatMessageGroup key={note.id} direction={note.out ? 'out' : 'in'} sender={note.out ? 'You' : 'Office'}><ChatBubble messageId={note.id} sender={note.out ? 'You' : 'Office'} direction={note.out ? 'out' : 'in'} time={note.time} text={note.text} status={note.out ? 'read' : undefined} /></ChatMessageGroup>)}
              </ChatThread>
              <div className="flex shrink-0 flex-wrap gap-2 px-4 pb-2">{QUICK.map(message => <Button key={message} variant="outline" shape="pill" onPress={() => send(message)}>{message}</Button>)}</div>
              <ChatComposerShell editor={<Input hasTouchArea aria-label="Message to the office" placeholder="Write to the office" value={text} onChange={event => setText(event.target.value)} onKeyDown={event => {if (event.key === 'Enter') send(text);}} />} trailing={<Button size="icon-lg" aria-label="Send message" disabled={!text.trim()} onPress={() => send(text)}><Icon as={ArrowUp} /></Button>} />
            </> : <div className="min-h-0 flex-1 overflow-y-auto">{place === 'me' ? <Me stops={stops} /> : <Route stops={stops} onOpen={setOpenId} onBreak={() => setPlace('me')} />}</div>}
      <nav aria-label="Main" className="grid shrink-0 grid-cols-3 gap-1 border-t border-border-subtle bg-background p-2">
        {PLACES.map(({id, name, icon}) => <Button key={id} size="lg" variant={place === id ? 'secondary' : 'ghost'} aria-current={place === id ? 'page' : undefined} onPress={() => setPlace(id)}><Icon as={icon} tone={place === id ? 'primary' : 'inherit'} />{name}</Button>)}
      </nav>
    </>}
    <Toaster id={TOASTS.toasterId} position="top-center" />
  </div></div></PageProvider></Screen>;
}
