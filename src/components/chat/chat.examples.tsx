"use client";

import { ArrowUp, Copy, MoreHorizontal, Paperclip, Play, Reply, Smile } from "lucide-react";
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
import { Input } from "../input/input";
import { Tooltip } from "../tooltip/tooltip";
import { ChatBubble, ChatComposerShell, ChatDaySeparator, ChatMessageGroup, ChatSystemNotice, ChatUnreadDivider, type ChatDeliveryStatus } from "./chat";
import { ChatThread } from "./chat-thread";
import { groupChatMessages } from "./group-chat-messages";

const sketch = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" color="CanvasText"><rect width="320" height="220" fill="Canvas"/><rect x="20" y="20" width="280" height="180" rx="8" fill="currentColor" opacity=".04"/><g fill="none" stroke="currentColor" opacity=".5"><path d="M40 55h240M40 155h240M175 75v60M195 75h60v60h-60zM40 175h80M135 175h80"/><rect x="40" y="75" width="110" height="12" rx="3"/><rect x="40" y="98" width="85" height="8" rx="3"/><rect x="40" y="120" width="50" height="15" rx="7"/></g></svg>')}`;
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
    ...(older ? [{ id: "older", timestamp: "2026-10-19T13:00Z", senderId: "jan", direction: "in" as const, body: pick("Here's the brief for the new client portal.", "Hier is de briefing voor het nieuwe klantportaal.") }] : []),
    { id: "brief", timestamp: "2026-10-20T14:45Z", senderId: "jan", direction: "in" as const, body: pick("Morning! A first look at the portal 👇", "Goedemorgen! Een eerste blik op het portaal 👇") },
    { id: "image", timestamp: "2026-10-20T14:46Z", senderId: "jan", direction: "in" as const, body: pick("Two directions for the welcome screen.", "Twee richtingen voor het welkomstscherm.") },
    { id: "yes", timestamp: "2026-10-20T14:48Z", senderId: "you", direction: "out" as const, body: pick("Love the first direction. Let's keep the navigation simple.", "De eerste richting ziet er goed uit. Laten we de navigatie eenvoudig houden.") },
    { id: "notice", timestamp: "2026-10-21T15:40Z", senderId: "system", direction: "system" as const, body: pick("Chat shared with the team", "Chat gedeeld met het team") },
    { id: "quote", timestamp: "2026-10-21T15:55Z", senderId: "jan", direction: "in" as const, body: pick("Done! *Version two* is ready.\nI've added the onboarding notes too.", "Klaar! *Versie twee* is gereed.\nIk heb de onboardingnotities ook toegevoegd.") },
    { id: "document", timestamp: "2026-10-21T15:56Z", senderId: "jan", direction: "in" as const, body: "" },
    { id: "reply", timestamp: "2026-10-21T15:57Z", senderId: "you", direction: "out" as const, body: pick("Perfect, thank you! I'll review it with the team tomorrow.", "Perfect, bedankt! Ik bespreek het morgen met het team.") },
    { id: "failed", timestamp: "2026-10-21T15:58Z", senderId: "you", direction: "out" as const, body: pick("Could we also add a quick welcome video?", "Kunnen we ook een korte welkomstvideo toevoegen?") },
    { id: "deleted", timestamp: "2026-10-21T15:59Z", senderId: "jan", direction: "in" as const, body: "" },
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
    <div className="flex w-full justify-center"><div ref={root} data-slot="chat-example" className="flex h-(--size-step-192) w-full max-w-2xl flex-col overflow-hidden rounded-dialog border border-border bg-background-raised shadow-card">
      <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3"><Avatar name="Jan de Vries" size="lg" /><div className="min-w-0 flex-1"><div className="text-body font-medium text-foreground">Jan de Vries</div><div className="text-xs text-foreground-secondary">{pick("Client portal · WhatsApp", "Klantportaal · WhatsApp")}</div></div><Badge variant="dot" tone="neutral" size="sm">{pick("Shared", "Gedeeld")}</Badge><Button variant="ghost" size="icon-sm" aria-label={pick("Conversation details", "Gespreksdetails")} onPress={() => setPreview(true)}><Icon as={MoreHorizontal} /></Button></div>
      <ChatThread messageIds={items.map((m) => m.id)} hasOlder={!older} onLoadOlder={() => setOlder(true)} className="h-full">
        {sections.map((section) => <section key={section.key} className="flex flex-col gap-4">
          <ChatDaySeparator>{section.label}</ChatDaySeparator>
          {section.groups.map((group) => group.direction === "system" ? <ChatSystemNotice key={group.key}>{group.items[0]!.body}</ChatSystemNotice> : <div key={group.key}>
            {group.key === "quote" ? <ChatUnreadDivider count={3} /> : null}
            <ChatMessageGroup direction={group.direction} sender={group.direction === "in" ? "Jan de Vries" : pick("You", "Jij")} originLabel={group.direction === "out" ? (group.key === "yes" ? pick("You · via phone", "Jij · via telefoon") : pick("You · via HeedBox", "Jij · via HeedBox")) : undefined}>
              {group.items.map((item, index) => <ChatBubble key={item.id} messageId={item.id} sender={item.direction === "in" ? "Jan" : pick("You", "Jij")} time={new Intl.DateTimeFormat(nl ? "nl-NL" : "en-GB", { timeZone: "Europe/Amsterdam", timeStyle: "short" }).format(new Date(item.timestamp))} dateTime={item.timestamp} direction={item.direction === "out" ? "out" : "in"} position={group.items.length === 1 ? "single" : index === 0 ? "first" : index === group.items.length - 1 ? "last" : "middle"}
                text={item.body.replaceAll("*", "")} status={item.direction === "out" ? item.id === "failed" && !retried ? "failed" : "read" : undefined} onRetry={() => setRetried(true)} deleted={item.id === "deleted"} edited={item.id === "reply"}
                quote={item.id === "quote" ? { messageId: "yes", sender: pick("You", "Jij"), text: pick("Let's keep the navigation simple.", "Laten we de navigatie eenvoudig houden.") } : undefined} onQuoteClick={quoteClick}
                reactions={item.id === "reply" ? [{ emoji: "🙌", count: reacted ? 2 : 1, selected: reacted, onPress: () => setReacted(!reacted) }] : []}
                attachments={item.id === "image" ? [{ id: "screen-a", kind: "image", src: sketch, alt: pick("Welcome screen, first direction", "Welkomstscherm, eerste richting"), onOpen: () => setPreview(true) }, { id: "screen-b", kind: "image", src: sketch, alt: pick("Welcome screen, second direction", "Welkomstscherm, tweede richting"), onOpen: () => setPreview(true) }] : item.id === "document" ? [{ id: "brief-pdf", kind: "document", name: "Onboarding.pdf", size: "240 KB", onOpen: () => setPreview(true) }] : []}
                actions={<>{action(pick("Reply", "Antwoorden"), Reply, () => setReplying(true))}{action(pick("React", "Reageren"), Smile, () => setReacted(!reacted))}{action(pick("Copy", "Kopiëren"), Copy, () => { if (typeof navigator !== "undefined") void navigator.clipboard?.writeText(item.body).catch(() => {}); })}</>}
              >{item.id === "quote" ? <EditorReadOnly value={fromWhatsAppMarkup(item.body)} /> : undefined}</ChatBubble>)}
            </ChatMessageGroup>
          </div>)}
        </section>)}
      </ChatThread>
      {replying ? <div className="flex items-center gap-2 border-t border-border-subtle bg-primary-subtle px-4 py-2 text-xs text-foreground-secondary">{pick("Replying to Jan", "Antwoord op Jan")}<Button variant="link" size="xs" onPress={() => setReplying(false)}>{pick("Cancel", "Annuleren")}</Button></div> : null}
      <ChatComposerShell leading={<Tooltip content={pick("Attach file", "Bestand toevoegen")}><Button variant="ghost" size="icon" aria-label={pick("Attach file", "Bestand toevoegen")} onPress={() => setPreview(true)}><Icon as={Paperclip} /></Button></Tooltip>}
        editor={<Input aria-label={pick("Message", "Bericht")} placeholder={pick("Write a message…", "Schrijf een bericht…")} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && draft.trim()) { setSent([...sent, draft]); setDraft(""); setReplying(false); } }} />}
        trailing={<Button size="icon" aria-label={pick("Send message", "Bericht verzenden")} disabled={!draft.trim()} onPress={() => { setSent([...sent, draft]); setDraft(""); setReplying(false); }}><Icon as={ArrowUp} /></Button>} />
    </div></div>
    <Dialog isOpen={preview} onOpenChange={setPreview}><DialogHeader><DialogTitle>{pick("Attachment preview", "Bijlagevoorbeeld")}</DialogTitle><DialogDescription>{pick("Local example preview. Connect onOpen to your authorized media viewer.", "Lokaal voorbeeld. Koppel onOpen aan je beveiligde mediaviewer.")}</DialogDescription></DialogHeader><img src={sketch} alt={pick("Welcome screen wireframe", "Wireframe van het welkomstscherm")} className="w-full rounded-card bg-background" /></Dialog>
  </KitProvider>;
}

function DeliveryExamples() {
  return <div className="flex flex-col gap-4">{(["sending", "sent", "delivered", "read", "failed"] as ChatDeliveryStatus[]).map((status) => <ChatBubble key={status} messageId={status} sender="You" time="17:57" direction="out" text="The preview is ready to review." status={status} onRetry={() => {}} />)}<ChatBubble messageId="unsupported" sender="Jan" time="17:58" direction="in" unsupported /><ChatBubble messageId="unavailable" sender="Jan" time="17:59" direction="in" attachments={[{ id: "missing", kind: "unavailable" }]} /></div>;
}

export const { meta, examples } = defineExamples({
  component: "ChatThread", category: "data-display", status: "beta",
  description: "Real chat threads with grouped incoming/outgoing bubbles, localized day sections, delivery receipts, media and anchored scrolling.",
  subcomponents: ["ChatBubble", "ChatMessageGroup", "ChatDaySeparator", "ChatUnreadDivider", "ChatSystemNotice", "ChatComposerShell"],
  whenToUse: ["Messaging and WhatsApp conversations with distinct incoming/outgoing messages.", "Call groupChatMessages(messages, { locale, timeZone, now, messages }) for stable timestamp/tiebreak order and DST-safe day → sender groups; system direction always breaks a group. Extend ChatMessage with consumer fields.", "Pass ordered messageIds (including notices) to ChatThread, and onLoadOlder + hasOlder for paged history. Give it a bounded height; place ChatComposerShell beside it in a flex column.", "Use variant=direct on ChatThread to hide incoming attribution for every nested group. ChatBubble bodyClassName styles rich composition; plain text has no block margins or minimum height and reserves inline metadata space. Rich block children use a compact metadata row. ChatComposerShell.top accepts ChatReplyPreview. ChatBubble highlighted flashes quote jumps; selected is visual selection; onReactionClick makes static reaction chips interactive.", "Default body preserves line breaks and linkifies HTTP(S); children accepts EditorReadOnly with fromWhatsAppMarkup. Supply text or aria-label as a rich-body summary.", "All owned copy inherits KitProvider.messages; the pure grouping helper takes the same catalog. App-owned sender/origin/event/media labels and formatted times remain consumer-owned.", "Loaded histories intentionally stay mounted, including above 300 items: dynamic media heights, quoted-message focus and a fully browsable screen-reader log require stable DOM anchors. Load history in pages with onLoadOlder. For exceptionally long archives, paginate conversations or provide a measured, accessible windowing adapter in the consumer; generic fixed-row virtualization loses these guarantees.", "The log uses aria-live=off plus a separate polite arrival counter, so prepended history does not repeat. ResizeObserver follows late media loads and restores the visible anchor when reading older messages."],
  whenNotToUse: ["Audit events: use Timeline.", "Record comments and field activity: use RecordCommentStream.", "Rich document editing: use Editor, not ChatComposerShell (layout only)."],
  keyboard: ["Tab — enter the log, current message and message controls.", "Up/Down — previous/next message; Home/End — first/last loaded message. Nested editors and controls retain their own keys.", "Enter/Space — jump to latest, retry, quoted replies, attachments and reactions. Jump returns focus to the latest message."],
  tokens: ["card", "background-canvas", "background-raised", "primary-subtle", "primary-text", "foreground", "foreground-secondary", "border-subtle", "radius-dialog"],
  related: ["Avatar", "Editor", "Timeline", "Badge", "Tooltip"],
  preview: () => <div className="flex flex-col gap-2"><ChatBubble messageId="p1" sender="Jan" direction="in" time="17:55" text="The preview is ready 👋" /><ChatBubble messageId="p2" sender="You" direction="out" time="17:57" text="Looks great, thank you!" status="read" /></div>,
}, [
  { name: "Bubble states", description: "Delivery states, accessible retry, unsupported content and unavailable media.", render: () => <ChatThread messageIds={["sending", "sent", "delivered", "read", "failed", "unsupported", "unavailable"]} className="h-(--size-step-128)"><DeliveryExamples /></ChatThread>, code: '<ChatThread messageIds={["m1"]} className="h-(--size-step-72)">\n  <ChatBubble messageId="m1" sender="You" direction="out" time="17:57" text="The preview is ready." status="read" />\n</ChatThread>' },
  { name: "Mixed thread · English", description: "Realistic local interactions: load history, follow a quote, toggle a reaction, retry, open an attachment and send a draft. Scroll up to see yesterday and incoming image groups.", render: () => <ChatThreadExample />, code: '<ChatThread messageIds={messages.map(m => m.id)} hasOlder={hasOlder} onLoadOlder={loadOlder}>\n  <ChatDaySeparator>Today</ChatDaySeparator>\n  <ChatMessageGroup sender="Jan" direction="in">\n    <ChatBubble messageId="m1" sender="Jan" time="17:57" direction="in" text="Ready to review." />\n  </ChatMessageGroup>\n</ChatThread>' },
  { name: "Mixed thread · Nederlands", description: "Complete Dutch catalog via KitProvider.messages, Dutch consumer copy and explicit Europe/Amsterdam grouping/timezone.", render: () => <ChatThreadExample nl />, code: '<KitProvider locale="nl-NL" messages={{ "This message was deleted": "Dit bericht is verwijderd", "Retry sending message": "Bericht opnieuw verzenden" }}>\n  <ChatBubble messageId="m1" sender="Jan" time="17:57" direction="in" deleted />\n</KitProvider>' },
  { name: "Voice and video slots", description: "App-owned players, thumbnails and transcripts fit the same message surface; no network or media session is owned by the Kit.", render: () => <ChatMessageGroup direction="in" sender="Jan" showSender={false}><ChatBubble messageId="voice" sender="Jan" direction="in" time="18:01" attachments={[{ id: "voice-1", kind: "audio", label: "Voice note, 18 seconds", children: <div className="flex items-center gap-3 bg-background/50 p-2"><Button variant="secondary" size="icon-sm" aria-label="Play voice note"><Icon as={Play} size="sm" /></Button><span className="text-xs text-foreground-secondary">▂ ▄ ▆ ▃ ▇ ▄ ▂ ▅ ▃ ▂</span><span className="text-2xs text-foreground-secondary">0:18</span></div> }, { id: "video-1", kind: "video", label: "Welcome video", children: <Button variant="secondary" size="sm"><Icon as={Play} size="sm" />Welcome video · 0:42</Button> }]} /></ChatMessageGroup>, code: '<ChatBubble messageId="voice" sender="Jan" time="18:01" direction="in" attachments={[{ id: "v1", kind: "audio", label: "Voice note", children: <audio controls src={authorizedUrl} /> }]} />' },
]);
