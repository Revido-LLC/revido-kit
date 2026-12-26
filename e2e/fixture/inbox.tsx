import { Archive, ArrowUp, ChevronDown, Clock, MoreHorizontal, PencilLine, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Avatar } from "../../src/components/avatar/avatar";
import { Badge } from "../../src/components/badge/badge";
import { Button } from "../../src/components/button/button";
import { ComposerSurface } from "../../src/components/composer-surface/composer-surface";
import { Conversation } from "../../src/components/conversation/conversation";
import { ConversationRow } from "../../src/components/conversation-row/conversation-row";
import { DraftStatus } from "../../src/components/draft-status/draft-status";
import { ListView } from "../../src/components/list-view/list-view";
import { Menu, MenuItem, MenuTrigger } from "../../src/components/menu/menu";
import { Skeleton } from "../../src/components/skeleton/skeleton";
import { ThreadHeader } from "../../src/components/thread-header/thread-header";
import { fromMarkdown } from "../../src/editor/codec/from-markdown";
import { EditorComposer } from "../../src/editor/composer";
import { cn } from "../../src/lib/cn";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

// ?dark ?dir=rtl ?loading ?pane=list|thread (below md) ?composer=prepared|editing|empty ?recipients ?long ?corners (a theme with less round buttons)
const params = new URLSearchParams(location.search);
if (params.has("dark")) document.documentElement.classList.add("dark");
if (params.has("corners")) document.documentElement.style.setProperty("--radius-button", "0.5rem");
const rtl = params.get("dir") === "rtl";
const pane = params.get("pane") ?? "list";

const REPLY = "Hi Hanna,\n\nYour bike is ready. We replaced the chain and both brake pads, and the gears shift smoothly again. The total is € 84.50.\n\nYou can collect it today until 18:00.";

const actions = (
  <>
    <Button variant="quiet" size="icon-sm" aria-label="Snooze"><Clock aria-hidden /></Button>
    <Button variant="quiet" size="icon-sm" aria-label="Archive"><Archive aria-hidden /></Button>
  </>
);
const Person = ({ name, company }: { name: string; company?: boolean }) => <Avatar size="xl" name={name} shape={company ? "company" : "person"} />;
const Owner = ({ name }: { name: string }) => <Avatar size="sm" name={name} />;

function List() {
  return (
    <ListView aria-label="Conversations" defaultSelectedKeys={["hanna"]} disallowEmptySelection>
      <ConversationRow id="hanna" leading={<Person name="Hanna Vos" />} title="Hanna Vos" time="10:32" preview="Is my bike ready today?" labels={<Badge size="sm">Workshop</Badge>} reply={{ icon: <PencilLine />, text: "Reply ready: chain and brake pads replaced", value: "€ 84.50" }} owner={<Owner name="Milan Peters" />} actions={actions} isWaiting />
      <ConversationRow id="tom" leading={<Person name="Tom Okafor" />} title="Tom Okafor" time="10:05" preview="Rear wheel makes a clicking noise when I ride uphill" labels={<Badge size="sm" tone="warning">Urgent</Badge>} reply={{ icon: <PencilLine />, text: "Reply ready: free check on Thursday" }} owner={<Owner name="Ines Costa" />} actions={actions} isUnread />
      <ConversationRow id="club" leading={<Person company name="Riverside Cycling Club" />} title="Riverside Cycling Club" time="09:41" preview="Spring check for twelve bikes" reply={{ icon: <PencilLine />, text: "Quote ready", value: "€ 1,284.00" }} actions={actions} isUnread />
      <ConversationRow id="long" leading={<Person name="Annemarie van der Westhuizen-Oosterbroek" />} title="Annemarie van der Westhuizen-Oosterbroek" time="Yesterday" preview="Fahrradrahmennummernregistrierungsbescheinigung für die Versicherung" labels={<><Badge size="sm">Insurance</Badge><Badge size="sm">Parts</Badge></>} reply={{ text: "You: Fahrradversicherungsschadensmeldeformular im Anhang", value: "€ 12,450.00" }} owner={<Owner name="Jonas Berg" />} actions={actions} />
      <ConversationRow id="ana" leading={<Person name="Ana Lima" />} title="Ana Lima" time="Yesterday" actions={actions} />
      <ConversationRow id="plain" title="+31 6 1234 5678" time="Mon" preview="Do you also repair e-bikes?" reply={{ text: "You: Yes, bring the charger too." }} actions={actions} />
      <ConversationRow id="sam" leading={<Person name="Sam Reyes" />} title="Sam Reyes" time="Mon" preview="Thanks, it rides like new!" owner={<Owner name="Milan Peters" />} actions={actions} />
      <ConversationRow id="noor" density="comfortable" leading={<Person name="Noor Haddad" />} title="Noor Haddad" time="21 Mar" preview="I would like to have the saddle raised and the lights checked before our holiday, because we leave on the first of April." actions={actions} />
    </ListView>
  );
}

function ComposerArea() {
  const [mode, setMode] = useState(params.get("composer") ?? "prepared");
  const [draft, setDraft] = useState(() => fromMarkdown(REPLY));
  const header = mode === "empty" ? undefined : (
    <>
      <div className="flex min-w-0 items-center gap-2">
        <DraftStatus status="ready" className="flex-1" />
        <Button variant="quiet" size="icon-sm" aria-label="Write another reply"><RefreshCw aria-hidden /></Button>
        <Button variant="quiet" size="icon-sm" aria-label="Discard"><X aria-hidden /></Button>
      </div>
      {params.has("recipients") ? <div className="flex min-w-0 flex-col">{["To", "Cc", "Bcc"].map((line) => (
        <div key={line} data-testid="recipients" className="flex min-w-0 items-baseline gap-2 border-b border-border-subtle py-1.5 text-body">
          <span className="w-(--size-step-7) shrink-0 text-foreground-tertiary">{line}</span>
          <span className="flex min-w-0 flex-wrap gap-1">{["Hanna Vos", "Annemarie van der Westhuizen-Oosterbroek", "workshop@example.com"].map((name) => <Badge key={name}>{name}</Badge>)}</span>
        </div>
      ))}</div> : null}
    </>
  );
  if (mode === "prepared") {
    return (
      <ComposerSurface data-testid="sheet" elevation="raised" role="group" aria-label="Prepared reply" header={header} footer={{ left: <Button variant="ghost" size="icon-sm" aria-label="Snooze reply"><Clock aria-hidden /></Button>, right: <><Button variant="ghost" onPress={() => setMode("editing")}>Edit</Button><Button>Send<ArrowUp aria-hidden /></Button></> }}>
        {REPLY}
      </ComposerSurface>
    );
  }
  return (
    <div data-testid="sheet">
      <EditorComposer elevation="raised" aria-label="Reply" placeholder="Write a reply" header={header} value={mode === "empty" ? undefined : draft} onChange={mode === "empty" ? undefined : ({ json }) => setDraft(json)} attachAction={{ onFiles: () => {} }} sendAction={{ onPress: () => {}, label: "Send", showLabel: true }} footer={{ right: mode === "empty" ? undefined : <Button variant="ghost" onPress={() => setMode("prepared")}>Done</Button> }} />
    </div>
  );
}

const Mail = ({ name, time, children }: { name: string; time: string; children: string }) => (
  <article className="flex min-w-0 flex-col gap-2">
    <div className="flex items-center gap-2"><Avatar size="md" name={name} aria-hidden /><span className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</span><span className="text-xs text-foreground-tertiary tabular-nums">{time}</span></div>
    <p className="text-reading">{children}</p>
  </article>
);

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={rtl ? "ar-EG" : "en-GB"}>
    <div dir={rtl ? "rtl" : undefined} className="flex h-dvh bg-background text-foreground">
      <section aria-label="Inbox" className={cn("min-h-0 w-full shrink-0 flex-col border-e border-border-subtle md:w-(--size-step-80) xl:w-(--size-step-96)", pane === "list" ? "flex" : "hidden md:flex")}>
        <div className="flex h-(--size-step-16) shrink-0 items-center px-5 text-base font-semibold">Inbox</div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
          {params.has("loading") ? <div role="status" aria-label="Loading conversations"><Skeleton variant="conversations" rows={8} /></div> : <List />}
        </div>
      </section>
      <section aria-label="Thread" className={cn("min-h-0 min-w-0 flex-1 flex-col", pane === "thread" ? "flex" : "hidden md:flex")}>
        <ThreadHeader
          onBack={() => {}} backLabel="Back to conversations" backUntil="md"
          leading={<Person name="Hanna Vos" />}
          title={params.has("long") ? "Annemarie van der Westhuizen-Oosterbroek en familie" : "Hanna Vos"}
          labels={<Badge size="sm">Workshop</Badge>}
          description={params.has("long") ? "annemarie.van.der.westhuizen-oosterbroek@example.com · Email" : "hanna@example.com · Email"}
          actions={<>
            <MenuTrigger><Button variant="ghost" size="sm" aria-label="Owner: Milan Peters"><Avatar size="sm" name="Milan Peters" aria-hidden /><span className="hidden sm:inline">Milan</span><ChevronDown aria-hidden /></Button><Menu aria-label="Owner"><MenuItem>Milan Peters</MenuItem></Menu></MenuTrigger>
            <MenuTrigger><Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal aria-hidden /></Button><Menu aria-label="More actions"><MenuItem>Archive</MenuItem></Menu></MenuTrigger>
          </>}
        />
        <Conversation width="wide" aria-label="Messages" footer={<ComposerArea />}>
          <Mail name="Hanna Vos" time="Mon 16:20">Hello, I brought my bike in this morning. The chain keeps slipping in the highest gears, and the front brake squeals when it rains. Could you have a look at both and tell me what it would cost?</Mail>
          <Mail name="Milan Peters" time="Mon 17:05">Hi Hanna, we will replace the chain and check the brake pads. I expect it to stay below € 90. I will let you know as soon as it is done.</Mail>
          <Mail name="Hanna Vos" time="10:32">That sounds good. Is my bike ready today? I would love to ride home on it.</Mail>
        </Conversation>
      </section>
    </div>
  </KitProvider>,
);
