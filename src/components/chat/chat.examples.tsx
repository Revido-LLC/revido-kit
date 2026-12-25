"use client";

import { ArrowUp, Copy, Globe, MoreHorizontal, Paperclip, Play, Reply, Smartphone, Smile } from "lucide-react";
import { useRef, useState } from "react";
import { defineExamples } from "../../lib/examples";
import type { KitMessages } from "../../lib/messages";
import { KitProvider } from "../../providers/kit-provider";
import { EditorReadOnly } from "../../editor/read-only";
import { fromWhatsAppMarkup } from "../../editor/codec/whatsapp";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from "../dialog/dialog";
import { Icon } from "../icon/icon";
import { IconTile } from "../icon/icon-tile";
import { Input } from "../input/input";
import { Tooltip } from "../tooltip/tooltip";
import { ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup, ChatSystemNotice, ChatUnreadDivider, type ChatDeliveryStatus } from "./chat";
import { ChatThread } from "./chat-thread";
import { groupChatMessages } from "./group-chat-messages";

/** A drawn doorstep with a parcel, so the example needs no network. */
const photo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="w" x2="1" y2="1"><stop stop-color="tan"/><stop offset="1" stop-color="rosybrown"/></linearGradient><linearGradient id="b" x2="1" y2="1"><stop stop-color="burlywood"/><stop offset="1" stop-color="peru"/></linearGradient></defs><path fill="url(#w)" d="M0 0h400v300H0z"/><path fill="darkslategray" d="M90 0h170v236H90z"/><path fill="none" stroke="black" stroke-opacity=".3" stroke-width="3" d="M112 20h54v80h-54zM184 20h54v80h-54zM112 124h54v90h-54zM184 124h54v90h-54z"/><circle cx="244" cy="118" r="6" fill="burlywood"/><path fill="linen" d="M0 236h400v64H0z"/><path opacity=".18" d="M196 274h160l14 10H190zM0 236h400v8H0z"/><path fill="url(#b)" d="M200 176h150v98H200z"/><path fill="wheat" d="M200 176h150l-10-14H212z"/><path fill="cornsilk" d="M264 162h20v112h-20z"/><path fill="white" d="M212 214h40v28h-40z"/><path stroke="dimgray" stroke-width="2" d="M217 221h28M217 228h20M217 235h24"/></svg>')}`;
const dutch = {
  "Chat messages": "Chatberichten", Today: "Vandaag", Yesterday: "Gisteren", "Jump to latest": "Naar nieuwste",
  "Load older messages": "Oudere berichten laden", "Loading older messages…": "Oudere berichten laden…",
  "Could not load older messages. Try again.": "Oudere berichten laden mislukt. Probeer opnieuw.",
  "1 new message": "1 nieuw bericht", "{count} new messages": "{count} nieuwe berichten",
  "{sender}, {time}: {text}, {status}": "{sender}, {time}: {text}, {status}", "{sender}, {time}: {text}": "{sender}, {time}: {text}",
  edited: "bewerkt", sending: "wordt verzonden", sent: "verzonden", delivered: "afgeleverd", read: "gelezen", failed: "mislukt",
  "This message was deleted": "Dit bericht is verwijderd", "Unsupported message": "Niet-ondersteund bericht",
  "Media unavailable": "Media niet beschikbaar", "Retry sending message": "Bericht opnieuw verzenden", Retry: "Opnieuw",
  "Reply to {sender}: {text}": "Antwoord op {sender}: {text}", "{emoji}, {count} reactions": "{emoji}, {count} reacties",
  "Not sent": "Niet verzonden", "{sender}: {text}, {status}": "{sender}: {text}, {status}",
  "Open {name}": "{name} openen", "Message attachments": "Berichtbijlagen", "(opens in a new tab)": "(opent in een nieuw tabblad)",
} satisfies KitMessages;
const now = new Date("2026-10-21T16:00:00Z");

/** Self-contained thread fixture for the docs hub and local light/dark review. All interactions are local demos. */
export function ChatThreadExample({ nl = false }: { nl?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [retried, setRetried] = useState(false);
  const [reacted, setReacted] = useState(true);
  const [preview, setPreview] = useState(false);
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const [older, setOlder] = useState(false);
  const [replying, setReplying] = useState(false);
  const pick = (en: string, value: string) => nl ? value : en;
  const items = [
    ...(older ? [{ id: "older", timestamp: "2026-10-19T13:00Z", senderId: "sarah", direction: "in" as const, body: pick("I just ordered the grey sofa.", "Ik heb net de grijze bank besteld.") }] : []),
    { id: "ask", timestamp: "2026-10-20T14:45Z", senderId: "sarah", direction: "in" as const, body: pick("Hi! Do you know when my sofa will be delivered?", "Hoi! Weten jullie wanneer mijn bank wordt bezorgd?") },
    { id: "number", timestamp: "2026-10-20T14:46Z", senderId: "sarah", direction: "in" as const, body: pick("Order 48213", "Bestelling 48213") },
    { id: "yes", timestamp: "2026-10-20T14:48Z", senderId: "you", direction: "out" as const, body: pick("Good news: it's on the truck. Thursday between 14:00 and 16:00.", "Goed nieuws: hij staat op de wagen. Donderdag tussen 14:00 en 16:00.") },
    { id: "notice", timestamp: "2026-10-21T15:40Z", senderId: "system", direction: "system" as const, body: pick("Chat shared with the team", "Chat gedeeld met het team") },
    { id: "quote", timestamp: "2026-10-21T15:54Z", senderId: "sarah", direction: "in" as const, body: pick("Perfect, I'm *home all day*.", "Perfect, ik ben *de hele dag thuis*.") },
    { id: "thumb", timestamp: "2026-10-21T15:54Z", senderId: "sarah", direction: "in" as const, body: "👍" },
    { id: "image", timestamp: "2026-10-21T15:55Z", senderId: "sarah", direction: "in" as const, body: pick("Can the small box go here?", "Mag de kleine doos hier staan?") },
    { id: "document", timestamp: "2026-10-21T15:56Z", senderId: "you", direction: "out" as const, body: "" },
    { id: "reply", timestamp: "2026-10-21T15:57Z", senderId: "you", direction: "out" as const, body: pick("Of course, I'll tell the driver. Your invoice is above.", "Natuurlijk, ik geef het door aan de chauffeur. De factuur staat hierboven.") },
    { id: "failed", timestamp: "2026-10-21T15:58Z", senderId: "you", direction: "out" as const, body: pick("Enjoy the new sofa!", "Veel plezier met de nieuwe bank!") },
    { id: "deleted", timestamp: "2026-10-21T15:59Z", senderId: "sarah", direction: "in" as const, body: "" },
    ...sent.map((body, i) => ({ id: `sent-${i}`, timestamp: `2026-10-21T16:${String(i).padStart(2, "0")}Z`, senderId: "you", direction: "out" as const, body })),
  ];
  const sections = groupChatMessages(items, { locale: nl ? "nl-NL" : "en-GB", timeZone: "Europe/Amsterdam", now, messages: nl ? dutch : undefined });
  const quoteClick = (id: string) => {
    const target = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-chat-message]") ?? []).find((node) => node.dataset.chatMessage === id);
    target?.scrollIntoView?.({ block: "center" });
    target?.focus({ preventScroll: true });
  };
  const action = (name: string, icon: typeof Reply, onPress?: () => void) => <Tooltip content={name}><Button variant="ghost" size="icon-xs" aria-label={name} onPress={onPress}><Icon as={icon} size="sm" /></Button></Tooltip>;
  return <KitProvider locale={nl ? "nl-NL" : "en-GB"} messages={nl ? dutch : undefined} motion={false}>
    <div className="flex w-full justify-center"><div ref={root} data-slot="chat-example" className="flex h-(--size-step-192) w-full max-w-2xl flex-col overflow-hidden rounded-dialog border border-border bg-background shadow-card">
      <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3"><Avatar name="Sarah de Vries" size="lg" /><div className="min-w-0 flex-1"><div className="text-body font-medium text-foreground">Sarah de Vries</div><div className="text-xs text-foreground-secondary">{pick("Order 48213 · Web chat", "Bestelling 48213 · Webchat")}</div></div><Badge variant="dot" tone="neutral" size="sm">{pick("Shared", "Gedeeld")}</Badge><Button variant="ghost" size="icon-sm" aria-label={pick("Conversation details", "Gespreksdetails")} onPress={() => setPreview(true)}><Icon as={MoreHorizontal} /></Button></div>
      <ChatThread messageIds={items.map((m) => m.id)} hasOlder={!older} onLoadOlder={() => setOlder(true)} className="h-full">
        {sections.map((section) => <section key={section.key} className="flex flex-col gap-3">
          <ChatDaySeparator>{section.label}</ChatDaySeparator>
          {section.groups.map((group) => group.direction === "system" ? <ChatSystemNotice key={group.key}>{group.items[0]!.body}</ChatSystemNotice> : <div key={group.key}>
            {group.key === "quote" ? <div className="pb-3"><ChatUnreadDivider count={3} /></div> : null}
            <ChatMessageGroup direction={group.direction} sender={group.direction === "in" ? "Sarah de Vries" : pick("You", "Jij")} originLabel={group.key === "yes" ? pick("You · via phone", "Jij · via telefoon") : undefined}>
              {group.items.map((item, index) => <ChatBubble key={item.id} messageId={item.id} sender={item.direction === "in" ? "Sarah" : pick("You", "Jij")} time={new Intl.DateTimeFormat(nl ? "nl-NL" : "en-GB", { timeZone: "Europe/Amsterdam", timeStyle: "short" }).format(new Date(item.timestamp))} dateTime={item.timestamp} direction={item.direction === "out" ? "out" : "in"} position={group.items.length === 1 ? "single" : index === 0 ? "first" : index === group.items.length - 1 ? "last" : "middle"}
                text={item.body.replaceAll("*", "")} status={item.direction === "out" ? item.id === "failed" && !retried ? "failed" : "read" : undefined} onRetry={() => setRetried(true)} deleted={item.id === "deleted"} edited={item.id === "reply"}
                quote={item.id === "quote" ? { messageId: "yes", sender: pick("You", "Jij"), text: pick("Thursday between 14:00 and 16:00.", "Donderdag tussen 14:00 en 16:00.") } : undefined} onQuoteClick={quoteClick}
                reactions={item.id === "reply" ? [{ emoji: "🙌", count: reacted ? 2 : 1, selected: reacted, onPress: () => setReacted(!reacted) }] : []}
                attachments={item.id === "image" ? [{ id: "doorstep", kind: "image", src: photo, alt: pick("Doorstep with a parcel", "Stoep met een pakket"), onOpen: () => setPreview(true) }] : item.id === "document" ? [{ id: "invoice-pdf", kind: "document", name: "Invoice-48213.pdf", size: "240 KB", onOpen: () => setPreview(true) }] : []}
                actions={<>{action(pick("Reply", "Antwoorden"), Reply, () => setReplying(true))}{action(pick("React", "Reageren"), Smile, () => setReacted(!reacted))}{action(pick("Copy", "Kopiëren"), Copy, () => { if (typeof navigator !== "undefined") void navigator.clipboard?.writeText(item.body).catch(() => {}); })}</>}
              >{item.id === "quote" ? <EditorReadOnly value={fromWhatsAppMarkup(item.body)} /> : undefined}</ChatBubble>)}
            </ChatMessageGroup>
          </div>)}
        </section>)}
      </ChatThread>
      {replying ? <div className="flex items-center gap-2 border-t border-border-subtle bg-primary-subtle px-4 py-2 text-xs text-foreground-secondary">{pick("Replying to Sarah", "Antwoord op Sarah")}<Button variant="link" size="xs" onPress={() => setReplying(false)}>{pick("Cancel", "Annuleren")}</Button></div> : null}
      <ChatComposerShell leading={<Tooltip content={pick("Attach file", "Bestand toevoegen")}><Button variant="ghost" size="icon" aria-label={pick("Attach file", "Bestand toevoegen")} onPress={() => setPreview(true)}><Icon as={Paperclip} /></Button></Tooltip>}
        editor={<Input aria-label={pick("Message", "Bericht")} placeholder={pick("Write a message…", "Schrijf een bericht…")} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && draft.trim()) { setSent([...sent, draft]); setDraft(""); setReplying(false); } }} />}
        trailing={<Button size="icon" aria-label={pick("Send message", "Bericht verzenden")} disabled={!draft.trim()} onPress={() => { setSent([...sent, draft]); setDraft(""); setReplying(false); }}><Icon as={ArrowUp} /></Button>} />
    </div></div>
    <Dialog isOpen={preview} onOpenChange={setPreview}><DialogHeader><DialogTitle>{pick("Attachment preview", "Bijlagevoorbeeld")}</DialogTitle><DialogDescription>{pick("Local example preview. Connect onOpen to your authorized media viewer.", "Lokaal voorbeeld. Koppel onOpen aan je beveiligde mediaviewer.")}</DialogDescription></DialogHeader><img src={photo} alt={pick("Parcel on the doorstep", "Pakket op de stoep")} className="w-full rounded-card bg-background" /></Dialog>
  </KitProvider>;
}

function StatesExample() {
  const at = (index: number) => index === 0 ? "first" : index === 4 ? "last" : "middle";
  return <>
    <ChatMessageGroup direction="out" sender="You">{(["sending", "sent", "delivered", "read", "failed"] as ChatDeliveryStatus[]).map((status, index) => <ChatBubble key={status} messageId={status} sender="You" time="17:57" direction="out" position={at(index)} text="Your order is on its way." status={status} onRetry={() => {}} />)}</ChatMessageGroup>
    <ChatMessageGroup direction="in" sender="Sarah" showSender={false}>
      <ChatBubble messageId="deleted" sender="Sarah" time="17:58" direction="in" position="first" deleted />
      <ChatBubble messageId="unsupported" sender="Sarah" time="17:58" direction="in" position="middle" unsupported />
      <ChatBubble messageId="unavailable" sender="Sarah" time="17:59" direction="in" position="last" attachments={[{ id: "missing", kind: "unavailable" }]} />
    </ChatMessageGroup>
    <ChatBubble messageId="draft" sender="You" direction="out" status="draft" header="Reply ready" draftLabel="not sent yet" text="Shall we take the old sofa with us? It's € 45." onOpen={() => {}} openLabel="Edit reply" footer={<><Button variant="outline" size="sm">Edit</Button><Button size="sm">Send</Button></>} />
  </>;
}

/** The app names the channel in its header; the bubbles are the same for every channel. */
function ChannelsExample() {
  const channels = [
    { id: "phone", icon: Smartphone, name: "Sarah de Vries", channel: "Text message", ask: "Is my order on its way?", answer: "Yes, it arrives today before 16:00." },
    { id: "web", icon: Globe, name: "Tom Bakker", channel: "Web chat", ask: "Do you have this lamp in green?", answer: "We do. I've put one aside for you 🙂" },
  ];
  return <div className="flex flex-wrap gap-4">{channels.map(({ id, icon, name, channel, ask, answer }) => <div key={id} className="flex min-w-(--size-step-72) flex-1 flex-col overflow-hidden rounded-dialog border border-border bg-background">
    <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3"><IconTile as={icon} /><div className="min-w-0"><div className="truncate text-body font-medium text-foreground">{name}</div><div className="text-xs text-foreground-secondary">{channel}</div></div></div>
    <ChatThread variant="direct" messageIds={[`${id}-1`, `${id}-2`]} aria-label={`${channel} with ${name}`}>
      <ChatMessageGroup direction="in" sender={name}><ChatBubble messageId={`${id}-1`} sender={name} direction="in" time="11:02" text={ask} /></ChatMessageGroup>
      <ChatMessageGroup direction="out" sender="You"><ChatBubble messageId={`${id}-2`} sender="You" direction="out" time="11:04" status="read" text={answer} /></ChatMessageGroup>
    </ChatThread>
  </div>)}</div>;
}

export const { meta, examples } = defineExamples({
  component: "ChatThread", category: "data-display", status: "beta",
  description: "Real chat threads with grouped incoming/outgoing bubbles, localized day sections, delivery receipts, media and anchored scrolling.",
  subcomponents: ["ChatBubble", "ChatMessageGroup", "ChatDaySeparator", "ChatUnreadDivider", "ChatSystemNotice", "ChatComposerShell"],
  whenToUse: ["Messaging conversations with distinct incoming/outgoing messages, whatever channel they come from. Bubbles look the same for every channel; show its icon and name in your header.", "A prepared reply that was not sent: ChatBubble status=\"draft\", with header, draftLabel, onOpen and actions in footer. Outside a conversation use MessagePreview, the same bubble.", "Theme: chat { surface, incoming, outgoing, border, radius } in createTheme. outgoing \"brand\" is a soft tint instead of the full brand color.", "Call groupChatMessages(messages, { locale, timeZone, now, messages }) for stable timestamp/tiebreak order and DST-safe day → sender groups; system direction always breaks a group. Extend ChatMessage with consumer fields.", "Pass ordered messageIds (including notices) to ChatThread, and onLoadOlder + hasOlder for paged history. Give it a bounded height; place ChatComposerShell beside it in a flex column.", "Use variant=direct on ChatThread to hide incoming attribution for every nested group. ChatBubble bodyClassName styles rich composition; plain text has no block margins or minimum height and reserves inline metadata space. Rich block children use a compact metadata row. ChatComposerShell.top accepts ChatReplyPreview. ChatBubble highlighted flashes quote jumps; selected is visual selection; onReactionClick makes static reaction chips interactive.", "Default body preserves line breaks and linkifies HTTP(S); children accepts EditorReadOnly with fromWhatsAppMarkup. Supply text or aria-label as a rich-body summary.", "All owned copy inherits KitProvider.messages; the pure grouping helper takes the same catalog. App-owned sender/origin/event/media labels and formatted times remain consumer-owned.", "Loaded histories intentionally stay mounted, including above 300 items: dynamic media heights, quoted-message focus and a fully browsable screen-reader log require stable DOM anchors. Load history in pages with onLoadOlder. For exceptionally long archives, paginate conversations or provide a measured, accessible windowing adapter in the consumer; generic fixed-row virtualization loses these guarantees.", "The log uses aria-live=off plus a separate polite arrival counter, so prepended history does not repeat. ResizeObserver follows late media loads and restores the visible anchor when reading older messages."],
  whenNotToUse: ["Audit events: use Timeline.", "Record comments and field activity: use RecordCommentStream.", "Rich document editing: use Editor, not ChatComposerShell (layout only)."],
  keyboard: ["Tab — enter the log, current message and message controls.", "Up/Down — previous/next message; Home/End — first/last loaded message. Nested editors and controls retain their own keys.", "Enter/Space — jump to latest, retry, quoted replies, attachments and reactions. Jump returns focus to the latest message."],
  tokens: ["chat", "chat-incoming", "chat-outgoing", "chat-outgoing-foreground", "chat-outgoing-secondary", "chat-success", "foreground", "foreground-secondary", "radius-bubble"],
  related: ["Avatar", "Editor", "Timeline", "Badge", "Tooltip"],
  preview: () => <div className="flex flex-col gap-2"><ChatBubble messageId="p1" sender="Sarah" direction="in" time="17:55" text="Is my order on its way?" /><ChatBubble messageId="p2" sender="You" direction="out" time="17:57" text="Yes, it arrives today 👋" status="read" /></div>,
}, [
  { name: "Bubble states", description: "Delivery states, retry, deleted, unsupported and unavailable content, and a prepared reply that was not sent.", render: () => <ChatThread variant="direct" messageIds={["sending", "sent", "delivered", "read", "failed", "deleted", "unsupported", "unavailable", "draft"]} className="h-(--size-step-160)"><StatesExample /></ChatThread>, code: '<ChatThread messageIds={["m1", "m2"]} className="h-(--size-step-72)">\n  <ChatBubble messageId="m1" sender="You" direction="out" time="17:57" text="Your order is on its way." status="read" />\n  <ChatBubble messageId="m2" sender="You" direction="out" status="draft" text="Prepared reply" onOpen={edit} openLabel="Edit reply" footer={<Button size="sm" onPress={send}>Send</Button>} />\n</ChatThread>' },
  { name: "Mixed thread · English", description: "Realistic local interactions: load history, follow a quote, toggle a reaction, retry, open an attachment and send a draft. Scroll up to see yesterday and incoming image groups.", render: () => <ChatThreadExample />, code: '<ChatThread messageIds={messages.map(m => m.id)} hasOlder={hasOlder} onLoadOlder={loadOlder}>\n  <ChatDaySeparator>Today</ChatDaySeparator>\n  <ChatMessageGroup sender="Jan" direction="in">\n    <ChatBubble messageId="m1" sender="Jan" time="17:57" direction="in" text="Ready to review." />\n  </ChatMessageGroup>\n</ChatThread>' },
  { name: "Mixed thread · Nederlands", description: "Complete Dutch catalog via KitProvider.messages, Dutch consumer copy and explicit Europe/Amsterdam grouping/timezone.", render: () => <ChatThreadExample nl />, code: '<KitProvider locale="nl-NL" messages={{ "This message was deleted": "Dit bericht is verwijderd", "Retry sending message": "Bericht opnieuw verzenden" }}>\n  <ChatBubble messageId="m1" sender="Jan" time="17:57" direction="in" deleted />\n</KitProvider>' },
  { name: "Two channels", description: "One look for every channel. The app shows where the conversation comes from in its header.", render: () => <ChannelsExample />, code: '<Header icon={channel.icon} title={customer.name} subtitle={channel.name} />\n<ChatThread variant="direct" messageIds={messages.map(m => m.id)}>…</ChatThread>' },
  { name: "Voice and video slots", description: "App-owned players, thumbnails and transcripts fit the same message surface; no network or media session is owned by the Kit.", render: () => <ChatMessageGroup direction="in" sender="Jan" showSender={false}><ChatBubble messageId="voice" sender="Jan" direction="in" time="18:01" attachments={[{ id: "voice-1", kind: "audio", label: "Voice note, 18 seconds", children: <div className="flex items-center gap-3 bg-background/50 p-2"><Button variant="secondary" size="icon-sm" aria-label="Play voice note"><Icon as={Play} size="sm" /></Button><span className="text-xs text-foreground-secondary">▂ ▄ ▆ ▃ ▇ ▄ ▂ ▅ ▃ ▂</span><span className="text-2xs text-foreground-secondary">0:18</span></div> }, { id: "video-1", kind: "video", label: "Welcome video", children: <Button variant="secondary" size="sm"><Icon as={Play} size="sm" />Welcome video · 0:42</Button> }]} /></ChatMessageGroup>, code: '<ChatBubble messageId="voice" sender="Jan" time="18:01" direction="in" attachments={[{ id: "v1", kind: "audio", label: "Voice note", children: <audio controls src={authorizedUrl} /> }]} />' },
]);
